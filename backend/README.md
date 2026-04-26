# Gold Kinen Chat Backend

Backend API server for the Gold Kinen Customer Support Chat System.

## Tech Stack

- Node.js 20+
- Express.js
- TypeScript
- Socket.io (WebSocket)
- PostgreSQL (Database)
- Redis (Cache & Queue)

## Project Structure

```
backend/
├── src/
│   ├── config/         # Database & Redis configuration
│   ├── controllers/    # Request handlers
│   ├── middleware/     # Express middleware
│   ├── models/         # Data models
│   ├── routes/         # API routes
│   ├── services/       # Business logic
│   ├── socket/         # WebSocket handlers
│   ├── types/          # TypeScript types
│   ├── utils/          # Utilities
│   └── server.ts       # Main server file
├── tests/              # Test files
├── schema.sql          # Database schema
└── package.json
```

## Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Environment Variables

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

### 3. Database Setup

```bash
# Start PostgreSQL (if using Docker)
docker-compose up postgres -d

# Run migrations
psql -U postgres -d goldkinen_chat_dev -f schema.sql
```

### 4. Start Development Server

```bash
npm run dev
```

Server will start on `http://localhost:3001`

## Available Scripts

- `npm run dev` - Start development server with hot reload
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm test` - Run tests
- `npm run lint` - Run ESLint
- `npm run format` - Format code with Prettier

## API Endpoints

### Agent Endpoints

- `POST /api/agent/login` - Agent login
- `POST /api/agent/logout` - Agent logout
- `GET /api/agent/dashboard` - Get dashboard data
- `POST /api/agent/accept-customer` - Accept customer from queue

### Customer Endpoints

- `POST /api/customer/join` - Join chat queue
- `GET /api/customer/queue-status/:sessionId` - Get queue position

### Chat Endpoints

- `GET /api/chat/history/:sessionId` - Get chat history
- `POST /api/chat/end` - End chat session

## WebSocket Events

### Client → Server

- `customer:connect` - Customer connects
- `agent:connect` - Agent connects
- `message:send` - Send message
- `typing:start` - Start typing
- `typing:stop` - Stop typing

### Server → Client

- `connected` - Connection confirmed
- `message:new` - New message received
- `typing:indicator` - Typing status
- `queue:position_updated` - Queue position changed
- `chat:accepted` - Agent accepted chat

## Default Agent Codes

For development/testing:
- `AGENT001`
- `AGENT002`
- `AGENT003`

## License

Proprietary - Gold Kinen Ltd.
