# Demo Backend Service

A Node.js backend service built with Express.js that provides a RESTful API.

## Features

- Express.js server with middleware setup
- CORS enabled for cross-origin requests
- Security headers with Helmet
- Request logging with Morgan
- Environment variable configuration
- Health check endpoint
- **Couchbase NoSQL database integration**
- **Full CRUD API endpoints with database persistence**
- Error handling middleware

## Prerequisites

### For Docker (Recommended)
- Docker
- Docker Compose

### For Local Development
- Node.js (version 16 or higher)
- npm or yarn

## Installation

### Using Docker (Recommended)
1. Clone or download this project
2. No additional installation required - Docker will handle everything

### Using Node.js directly
1. Clone or download this project
2. Install dependencies:
   ```bash
   npm install
   ```

## Configuration

### Using Docker
The application uses `config.env` as the environment file. Modify it as needed:
```bash
# Edit config.env to change environment variables
```

### Using Node.js directly
Copy the configuration file and modify as needed:
```bash
cp config.env .env
```

## Running the Application

### Using Docker (Recommended)

#### Production Mode
```bash
# Build and run with Docker Compose
docker-compose up -d

# Or build and run manually
docker build -t demo-backend .
docker run -p 3000:3000 demo-backend
```

#### Development Mode (with Hot Reloading)
```bash
# Run with hot reloading - changes to src/ files will auto-restart the server
docker-compose -f docker-compose.dev.yml up -d

# View real-time logs
docker-compose -f docker-compose.dev.yml logs -f
```

### Using Node.js directly

#### Development Mode
```bash
npm run dev
```
This will start the server with nodemon for automatic restarts on file changes.

#### Production Mode
```bash
npm start
```

## API Endpoints

### Base URL
- Development: `http://localhost:3000`

### Available Endpoints

#### GET /
Returns basic API information
```json
{
  "message": "Welcome to the Demo Backend API",
  "version": "1.0.0",
  "status": "running"
}
```

#### GET /health
Health check endpoint
```json
{
  "status": "healthy",
  "timestamp": "2024-01-01T00:00:00.000Z",
  "uptime": 123.456
}
```

#### GET /api/items
Returns a list of items
```json
{
  "items": [
    {
      "id": 1,
      "name": "Item 1",
      "description": "First item"
    },
    {
      "id": 2,
      "name": "Item 2",
      "description": "Second item"
    }
  ]
}
```

#### POST /api/items
Creates a new item

**Request Body:**
```json
{
  "name": "New Item",
  "description": "Item description"
}
```

**Response:**
```json
{
  "id": 1704067200000,
  "name": "New Item",
  "description": "Item description",
  "type": "item",
  "createdAt": "2024-01-01T00:00:00.000Z"
}
```

#### PUT /api/items/:id
Updates an existing item

**Request Body:**
```json
{
  "name": "Updated Item",
  "description": "Updated description"
}
```

**Response:**
```json
{
  "id": 1,
  "name": "Updated Item",
  "description": "Updated description",
  "type": "item",
  "updatedAt": "2024-01-01T00:00:00.000Z"
}
```

#### DELETE /api/items/:id
Deletes an item

**Response:**
```json
{
  "message": "Item deleted successfully"
}
```

## Project Structure

```
demo/
├── src/
│   └── app.js          # Main application file
├── package.json         # Dependencies and scripts
├── config.env          # Environment configuration
├── Dockerfile          # Production Docker container definition
├── Dockerfile.dev      # Development Docker container definition
├── docker-compose.yml  # Production Docker Compose
├── docker-compose.dev.yml # Development Docker Compose with hot reloading
├── nodemon.json        # Nodemon configuration for hot reloading
├── .dockerignore       # Docker build exclusions
└── README.md           # This file
```

## Dependencies

### Production Dependencies
- `express`: Web framework
- `cors`: Cross-origin resource sharing
- `helmet`: Security headers
- `morgan`: HTTP request logger
- `dotenv`: Environment variable loader
- `couchbase`: Couchbase NoSQL database SDK

### Development Dependencies
- `nodemon`: Auto-restart on file changes
- `jest`: Testing framework

## Scripts

### Docker Commands
- `docker-compose up -d`: Start production server
- `docker-compose -f docker-compose.dev.yml up -d`: Start development server with hot reloading
- `docker-compose down`: Stop and remove containers
- `docker build -t demo-backend .`: Build Docker image

### Node.js Commands
- `npm start`: Start the production server
- `npm run dev`: Start the development server with nodemon
- `npm test`: Run tests (when implemented)

## Environment Variables

- `PORT`: Server port (default: 3000)
- `NODE_ENV`: Environment mode (development/production)
- `COUCHBASE_URL`: Couchbase connection string (default: couchbase://couchbase)
- `COUCHBASE_USERNAME`: Couchbase username (default: Administrator)
- `COUCHBASE_PASSWORD`: Couchbase password (default: password)
- `COUCHBASE_BUCKET`: Couchbase bucket name (default: items)

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

MIT 