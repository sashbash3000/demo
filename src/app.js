const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
require('dotenv').config();

const couchbaseService = require('./services/couchbase');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(helmet()); // Security headers
app.use(cors()); // Enable CORS
app.use(morgan('combined')); // Logging
app.use(express.json()); // Parse JSON bodies
app.use(express.urlencoded({ extended: true })); // Parse URL-encoded bodies

// Routes
app.get('/', (req, res) => {
  res.json({
    message: 'Welcome to the Demo Backend API with Hot Reloading!',
    version: '1.0.0',
    status: 'running',
    environment: 'development',
    timestamp: new Date().toISOString(),
    hotReload: 'Working!'
  });
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// API routes
app.get('/api/items', async (req, res) => {
  try {
    const items = await couchbaseService.getAllItems();
    res.json({ items });
  } catch (error) {
    console.error('Error fetching items:', error);
    
    // Return mock data if database is not available
    if (error.message.includes('Not connected to Couchbase') || 
        error.message.includes('planning failure') ||
        error.message.includes('authentication failure')) {
      console.log('Returning mock data due to database connection issues');
      res.json({ 
        items: [
          { id: 1, name: 'Item 1', description: 'First item', type: 'item' },
          { id: 2, name: 'Item 2', description: 'Second item', type: 'item' },
          { id: 3, name: 'Item 3', description: 'Third item2', type: 'item' }
        ],
        note: 'Using mock data - database connection issues'
      });
    } else {
      res.status(500).json({ 
        error: 'Failed to fetch items',
        message: error.message 
      });
    }
  }
});

app.get('/api/items/:id', async (req, res) => {
  // Input validation and sanitization
  const itemId = parseInt(req.params.id);
  
  // Check if parsing failed or if ID is not a positive integer
  if (isNaN(itemId) || itemId <= 0 || !Number.isInteger(itemId)) {
    return res.status(400).json({ 
      error: 'Invalid ID',
      message: 'ID must be a positive integer'
    });
  }
  
  try {
    const item = await couchbaseService.getItemById(itemId);
    
    if (!item) {
      return res.status(404).json({ 
        error: 'Item not found',
        message: `Item with ID ${itemId} does not exist`
      });
    }
    
    res.json(item);
  } catch (error) {
    console.error('Error fetching item:', error);
    res.status(500).json({ 
      error: 'Failed to fetch item',
      message: error.message 
    });
  }
});

app.post('/api/items', async (req, res) => {
  const { name, description } = req.body;
  
  if (!name) {
    return res.status(400).json({ error: 'Name is required' });
  }
  
  try {
    const newItem = await couchbaseService.createItem({ name, description });
    res.status(201).json(newItem);
  } catch (error) {
    console.error('Error creating item:', error);
    res.status(500).json({ 
      error: 'Failed to create item',
      message: error.message 
    });
  }
});

app.put('/api/items/:id', async (req, res) => {
  const itemId = parseInt(req.params.id);
  const { name, description } = req.body;
  
  if (isNaN(itemId) || itemId <= 0 || !Number.isInteger(itemId)) {
    return res.status(400).json({ 
      error: 'Invalid ID',
      message: 'ID must be a positive integer'
    });
  }
  
  if (!name) {
    return res.status(400).json({ error: 'Name is required' });
  }
  
  try {
    const updatedItem = await couchbaseService.updateItem(itemId, { name, description });
    
    if (!updatedItem) {
      return res.status(404).json({ 
        error: 'Item not found',
        message: `Item with ID ${itemId} does not exist`
      });
    }
    
    res.json(updatedItem);
  } catch (error) {
    console.error('Error updating item:', error);
    res.status(500).json({ 
      error: 'Failed to update item',
      message: error.message 
    });
  }
});

app.delete('/api/items/:id', async (req, res) => {
  const itemId = parseInt(req.params.id);
  
  if (isNaN(itemId) || itemId <= 0 || !Number.isInteger(itemId)) {
    return res.status(400).json({ 
      error: 'Invalid ID',
      message: 'ID must be a positive integer'
    });
  }
  
  try {
    const deleted = await couchbaseService.deleteItem(itemId);
    
    if (!deleted) {
      return res.status(404).json({ 
        error: 'Item not found',
        message: `Item with ID ${itemId} does not exist`
      });
    }
    
    res.json({ message: 'Item deleted successfully' });
  } catch (error) {
    console.error('Error deleting item:', error);
    res.status(500).json({ 
      error: 'Failed to delete item',
      message: error.message 
    });
  }
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Start server
app.listen(PORT, async () => {
  console.log(`Server is running on port ${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/health`);
  console.log(`API documentation: http://localhost:${PORT}/`);
  
  // Connect to Couchbase
  try {
    await couchbaseService.connect();
  } catch (error) {
    console.error('Failed to connect to database:', error.message);
    console.log('Server will continue without database connection');
  }
});

module.exports = app; 