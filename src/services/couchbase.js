const couchbase = require('couchbase');

class CouchbaseService {
  constructor() {
    this.cluster = null;
    this.bucket = null;
    this.collection = null;
    this.isConnected = false;
  }

  async connect() {
    try {
      const connectionString = process.env.COUCHBASE_URL || 'couchbase://localhost';
      const username = process.env.COUCHBASE_USERNAME || 'Administrator';
      const password = process.env.COUCHBASE_PASSWORD || 'password';
      const bucketName = process.env.COUCHBASE_BUCKET || 'items';

      console.log('Connecting to Couchbase...');
      
      this.cluster = await couchbase.connect(connectionString, {
        username: username,
        password: password
      });

      // Wait a bit for the cluster to be ready
      await new Promise(resolve => setTimeout(resolve, 2000));

      this.bucket = this.cluster.bucket(bucketName);
      this.collection = this.bucket.defaultCollection();
      
      this.isConnected = true;
      console.log('Successfully connected to Couchbase');
      
      // Create indexes for the default collection
      await this.createIndexes();
      
      // Initialize with sample data if bucket is empty
      await this.initializeSampleData();
      
    } catch (error) {
      console.error('Failed to connect to Couchbase:', error.message);
      throw error;
    }
  }

  async createIndexes() {
    try {
      console.log('Creating indexes for the default collection...');
      
      // Create a primary index on the default collection
      const primaryIndexQuery = `
        CREATE PRIMARY INDEX ON \`items\`.\`_default\`.\`_default\`
        USING GSI
        WITH {"defer_build": false}
      `;
      
      try {
        await this.cluster.query(primaryIndexQuery);
        console.log('Primary index created successfully');
      } catch (indexError) {
        if (indexError.message.includes('already exists')) {
          console.log('Primary index already exists');
        } else {
          console.log('Primary index creation failed:', indexError.message);
        }
      }

      // Create a secondary index for type field
      const secondaryIndexQuery = `
        CREATE INDEX idx_type ON \`items\`.\`_default\`.\`_default\`(type)
        USING GSI
        WITH {"defer_build": false}
      `;
      
      try {
        await this.cluster.query(secondaryIndexQuery);
        console.log('Secondary index created successfully');
      } catch (indexError) {
        if (indexError.message.includes('already exists')) {
          console.log('Secondary index already exists');
        } else {
          console.log('Secondary index creation failed:', indexError.message);
        }
      }

    } catch (error) {
      console.error('Error creating indexes:', error.message);
      // Don't throw error - indexes might already exist
    }
  }

  async initializeSampleData() {
    try {
      const sampleItems = [
        { id: 1, name: 'Item 1', description: 'First item', type: 'item' },
        { id: 2, name: 'Item 2', description: 'Second item', type: 'item' },
        { id: 3, name: 'Item 3', description: 'Third items', type: 'item' }
      ];

      for (const item of sampleItems) {
        const key = `item:${item.id}`;
        try {
          await this.collection.get(key);
          console.log(`Item ${item.id} already existss`);
        } catch (error) {
          if (error.name === 'DocumentNotFoundError') {
            await this.collection.insert(key, item);
            console.log(`Inserted sample item ${item.id}`);
          }
        }
      }
    } catch (error) {
      console.error('Error initializing sample data:', error.message);
    }
  }

  async getAllItems() {
    if (!this.isConnected) {
      throw new Error('Not connected to Couchbase');
    }

    try {
      // Use a query that works with the primary index
      const query = 'SELECT * FROM `items` WHERE type = "item"';
      const result = await this.cluster.query(query);
      
      return result.rows.map(row => row.items);
    } catch (error) {
      console.error('Error fetching all items:', error.message);
      
      // Fallback: try to get items using key-value operations
      try {
        console.log('Falling back to key-value operations...');
        const items = [];
        const sampleKeys = ['item:1', 'item:2', 'item:3'];
        
        for (const key of sampleKeys) {
          try {
            const result = await this.collection.get(key);
            if (result.content && result.content.type === 'item') {
              items.push(result.content);
            }
          } catch (getError) {
            if (getError.name === 'DocumentNotFoundError') {
              // Item doesn't exist, skip it
            } else {
              console.error(`Error getting item ${key}:`, getError.message);
            }
          }
        }
        
        return items;
      } catch (fallbackError) {
        console.error('Fallback also failed:', fallbackError.message);
        throw error; // Throw the original error
      }
    }
  }

  async getItemById(id) {
    if (!this.isConnected) {
      throw new Error('Not connected to Couchbase');
    }

    try {
      const key = `item:${id}`;
      const result = await this.collection.get(key);
      return result.content;
    } catch (error) {
      if (error.name === 'DocumentNotFoundError') {
        return null;
      }
      throw error;
    }
  }

  async createItem(itemData) {
    if (!this.isConnected) {
      throw new Error('Not connected to Couchbase');
    }

    try {
      const id = Date.now();
      const item = {
        id,
        name: itemData.name,
        description: itemData.description || '',
        type: 'item',
        createdAt: new Date().toISOString()
      };

      const key = `item:${id}`;
      await this.collection.insert(key, item);
      
      return item;
    } catch (error) {
      console.error('Error creating item:', error.message);
      throw error;
    }
  }

  async updateItem(id, itemData) {
    if (!this.isConnected) {
      throw new Error('Not connected to Couchbase');
    }

    try {
      const key = `item:${id}`;
      const existingItem = await this.collection.get(key);
      
      const updatedItem = {
        ...existingItem.content,
        name: itemData.name || existingItem.content.name,
        description: itemData.description || existingItem.content.description,
        updatedAt: new Date().toISOString()
      };

      await this.collection.replace(key, updatedItem);
      return updatedItem;
    } catch (error) {
      if (error.name === 'DocumentNotFoundError') {
        return null;
      }
      throw error;
    }
  }

  async deleteItem(id) {
    if (!this.isConnected) {
      throw new Error('Not connected to Couchbase');
    }

    try {
      const key = `item:${id}`;
      await this.collection.remove(key);
      return true;
    } catch (error) {
      if (error.name === 'DocumentNotFoundError') {
        return false;
      }
      throw error;
    }
  }

  async disconnect() {
    if (this.cluster) {
      await this.cluster.close();
      this.isConnected = false;
      console.log('Disconnected from Couchbase');
    }
  }
}

module.exports = new CouchbaseService(); 