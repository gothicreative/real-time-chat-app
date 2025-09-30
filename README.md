# Real-time Chat Application

A full-stack real-time chat application built with:
- **Backend**: NestJS, Socket.IO, Prisma ORM
- **Frontend**: React
- **Deployment**: Docker, PM2 in cluster mode

## Features

- Real-time messaging using WebSockets
- Multi-user chat support
- Scalable architecture with PM2 cluster mode
- Dockerized for easy deployment
- Redis adapter for multi-instance support

## Prerequisites

- Node.js (v14 or higher)
- Docker and Docker Compose (optional)
- npm or yarn

## Getting Started

### Development

1. Install dependencies for both frontend and backend:
   ```bash
   cd backend && npm install
   cd ../frontend && npm install
   ```

2. Run the backend:
   ```bash
   cd backend
   npm run start:dev
   ```

3. Run the frontend (in a separate terminal):
   ```bash
   cd frontend
   npm start
   ```

4. Access the application:
   - Frontend: http://localhost:3000 (or another port if 3000 is in use)
   - Backend API: http://localhost:3000

### Production

1. Build and run the production version with Docker:
   ```bash
   docker-compose up --build
   ```

## Project Structure

```
├── backend/                 # NestJS backend
│   ├── src/
│   │   ├── chat/           # Chat module with WebSocket gateway
│   │   ├── prisma/         # Prisma service and module
│   │   └── main.ts         # Application entry point
│   ├── prisma/             # Prisma schema and migrations
│   ├── Dockerfile          # Development Dockerfile
│   ├── Dockerfile.prod     # Production Dockerfile with PM2
│   └── ecosystem.config.js # PM2 configuration
├── frontend/               # React frontend
│   ├── src/
│   │   ├── App.js          # Main chat component
│   │   └── App.css         # Styling
│   └── Dockerfile          # Frontend Dockerfile
├── docker-compose.yml      # Production Docker Compose
└── docker-compose.dev.yml  # Development Docker Compose
```

## Deployment with PM2

The backend is configured to run with PM2 in cluster mode, which allows it to take advantage of all available CPU cores. The configuration can be found in `backend/ecosystem.config.js`.

To deploy with PM2 directly (without Docker):

1. Build the application:
   ```bash
   cd backend
   npm run build
   ```

2. Start with PM2:
   ```bash
   npx pm2 start ecosystem.config.js
   ```

## Scaling

The application supports horizontal scaling through:
1. PM2 cluster mode for CPU utilization
2. Redis adapter for Socket.IO to sync events across instances
3. Docker for containerization and orchestration

## Database

The application uses SQLite for simplicity, but can be easily configured to use PostgreSQL, MySQL, or other databases supported by Prisma by updating the `prisma/schema.prisma` file.

## Testing the Connection

You can test the WebSocket connection using the provided test script:

```bash
node test-connection.js
```

This will connect to the server, join the chat, and send a test message.