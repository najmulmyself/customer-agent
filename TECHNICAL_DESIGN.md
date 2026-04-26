# Gold Kinen Customer Support Chat System - Technical Design Document

**Project Name:** Gold Kinen Live Chat Support System  
**Version:** 1.0  
**Last Updated:** April 26, 2026  
**Status:** Technical Design Phase

---

## 📋 Document Purpose

This document outlines the **technical implementation** of the Gold Kinen Customer Support Chat System. It describes **HOW** we will build the system based on the approved requirements.

**Prerequisites:** This document is based on `REQUIREMENTS.md` (v1.0)

---

## 🎯 Technical Overview

### System Type
**Real-time bidirectional communication web application** with separate interfaces for customers and agents.

### Architecture Pattern
**Client-Server with WebSocket** for real-time messaging and **RESTful API** for standard operations.

### Deployment Model
**Cloud-hosted web application** accessible via browsers (no installation required).

---

## 🏗️ System Architecture

### High-Level Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        USERS                                │
├──────────────────────┬──────────────────────────────────────┤
│   Customers          │          Agents                      │
│   (Web Browser)      │      (Web Browser)                   │
└──────────┬───────────┴─────────────┬────────────────────────┘
           │                         │
           │ HTTPS + WebSocket       │ HTTPS + WebSocket
           │                         │
┌──────────▼─────────────────────────▼────────────────────────┐
│                    Load Balancer (Nginx)                    │
└──────────┬─────────────────────────┬────────────────────────┘
           │                         │
┌──────────▼─────────┐    ┌──────────▼─────────────────────┐
│  Frontend Server   │    │   Backend Server (Node.js)     │
│  (React/Next.js)   │    │   - REST APIs                  │
│  - Customer UI     │    │   - WebSocket Server           │
│  - Agent UI        │    │   - Business Logic             │
└────────────────────┘    └────────┬───────────────────────┘
                                   │
                    ┌──────────────┼──────────────┐
                    │              │              │
         ┌──────────▼────┐  ┌─────▼──────┐  ┌───▼────────┐
         │  PostgreSQL   │  │   Redis    │  │  AWS S3    │
         │  (Database)   │  │  (Cache)   │  │ (Storage)  │
         └───────────────┘  └────────────┘  └────────────┘
```

### Technology Stack

#### Frontend
```yaml
Framework: Next.js 14+ with React 18+
Language: TypeScript
Styling: Tailwind CSS
State Management: Zustand or Redux Toolkit
Real-time: Socket.io-client
HTTP Client: Axios
Form Handling: React Hook Form
Validation: Zod
UI Components: shadcn/ui or Radix UI
Icons: Lucide React
Notifications: React Hot Toast
```

#### Backend
```yaml
Runtime: Node.js 20+ LTS
Framework: Express.js 4.x
Language: TypeScript
WebSocket: Socket.io 4.x
Authentication: JWT (jsonwebtoken)
Password Hashing: bcrypt
Validation: Joi or Zod
API Documentation: Swagger/OpenAPI
Logging: Winston
Environment: dotenv
```

#### Database
```yaml
Primary Database: PostgreSQL 15+
  - Relational data storage
  - ACID compliance
  - Full-text search support
  
Cache/Session Store: Redis 7+
  - Session management
  - Real-time data
  - Queue management
  - Pub/Sub for WebSocket scaling
  
File Storage: AWS S3 (future for file sharing)
```

#### DevOps & Infrastructure
```yaml
Hosting: AWS or DigitalOcean
Container: Docker + Docker Compose
Reverse Proxy: Nginx
SSL/TLS: Let's Encrypt (free SSL)
CDN: Cloudflare (optional)
CI/CD: GitHub Actions
Monitoring: PM2 + Sentry (error tracking)
Logging: CloudWatch or ELK Stack
Backup: Automated daily backups
```

---

## 🗄️ Database Design

### PostgreSQL Schema

#### Table 1: agents
```sql
CREATE TABLE agents (
    id SERIAL PRIMARY KEY,
    agent_code VARCHAR(50) UNIQUE NOT NULL,
    agent_name VARCHAR(100) NOT NULL,
    email VARCHAR(255),
    phone VARCHAR(20),
    is_active BOOLEAN DEFAULT true,
    last_login TIMESTAMP,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_agents_code ON agents(agent_code);
CREATE INDEX idx_agents_active ON agents(is_active);
```

#### Table 2: customers
```sql
CREATE TABLE customers (
    id SERIAL PRIMARY KEY,
    customer_identifier VARCHAR(255) UNIQUE NOT NULL, -- phone or email
    customer_name VARCHAR(100),
    contact_type VARCHAR(10) CHECK (contact_type IN ('phone', 'email')),
    first_seen TIMESTAMP DEFAULT NOW(),
    last_seen TIMESTAMP DEFAULT NOW(),
    total_chats INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_customers_identifier ON customers(customer_identifier);
CREATE INDEX idx_customers_contact_type ON customers(contact_type);
```

#### Table 3: chat_sessions
```sql
CREATE TABLE chat_sessions (
    id SERIAL PRIMARY KEY,
    session_id VARCHAR(100) UNIQUE NOT NULL,
    customer_id INTEGER REFERENCES customers(id) ON DELETE CASCADE,
    agent_id INTEGER REFERENCES agents(id) ON DELETE SET NULL,
    status VARCHAR(20) CHECK (status IN ('waiting', 'active', 'ended')) DEFAULT 'waiting',
    started_at TIMESTAMP,
    ended_at TIMESTAMP,
    duration_seconds INTEGER,
    queue_position INTEGER,
    queue_wait_time_seconds INTEGER,
    ended_by VARCHAR(10) CHECK (ended_by IN ('customer', 'agent', 'system')),
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_sessions_status ON chat_sessions(status);
CREATE INDEX idx_sessions_customer ON chat_sessions(customer_id);
CREATE INDEX idx_sessions_agent ON chat_sessions(agent_id);
CREATE INDEX idx_sessions_created ON chat_sessions(created_at DESC);
```

#### Table 4: messages
```sql
CREATE TABLE messages (
    id SERIAL PRIMARY KEY,
    message_id VARCHAR(100) UNIQUE NOT NULL,
    session_id VARCHAR(100) REFERENCES chat_sessions(session_id) ON DELETE CASCADE,
    sender_type VARCHAR(10) CHECK (sender_type IN ('customer', 'agent')) NOT NULL,
    sender_id INTEGER NOT NULL, -- customer_id or agent_id
    message_text TEXT NOT NULL,
    message_type VARCHAR(20) DEFAULT 'text', -- text, system (for future: image, file)
    is_read BOOLEAN DEFAULT false,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_messages_session ON messages(session_id);
CREATE INDEX idx_messages_created ON messages(created_at DESC);
CREATE INDEX idx_messages_read ON messages(is_read);
```

#### Table 5: agent_sessions
```sql
CREATE TABLE agent_sessions (
    id SERIAL PRIMARY KEY,
    agent_id INTEGER REFERENCES agents(id) ON DELETE CASCADE,
    session_token VARCHAR(255) UNIQUE NOT NULL,
    status VARCHAR(20) CHECK (status IN ('online', 'busy', 'offline')) DEFAULT 'online',
    current_chat_session_id VARCHAR(100),
    login_time TIMESTAMP DEFAULT NOW(),
    logout_time TIMESTAMP,
    last_activity TIMESTAMP DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_agent_sessions_token ON agent_sessions(session_token);
CREATE INDEX idx_agent_sessions_agent ON agent_sessions(agent_id);
CREATE INDEX idx_agent_sessions_status ON agent_sessions(status);
```

#### Table 6: queue
```sql
CREATE TABLE queue (
    id SERIAL PRIMARY KEY,
    customer_id INTEGER REFERENCES customers(id) ON DELETE CASCADE,
    session_id VARCHAR(100) UNIQUE REFERENCES chat_sessions(session_id) ON DELETE CASCADE,
    position INTEGER NOT NULL,
    joined_at TIMESTAMP DEFAULT NOW(),
    estimated_wait_minutes INTEGER
);

-- Indexes
CREATE INDEX idx_queue_position ON queue(position);
CREATE INDEX idx_queue_joined ON queue(joined_at);
```

### Redis Data Structures

```javascript
// Active agent sessions (hash)
// Key: agent:sessions
// Value: { agentId: { status, socketId, lastActivity } }

// Online agents list (set)
// Key: agents:online
// Value: [agentId1, agentId2, agentId3]

// Available agents list (set)
// Key: agents:available
// Value: [agentId1, agentId2]

// Busy agents list (set)
// Key: agents:busy
// Value: [agentId3]

// Queue (sorted set)
// Key: queue:waiting
// Score: timestamp (for FIFO)
// Value: sessionId

// Active chat sessions (hash)
// Key: sessions:active:{sessionId}
// Value: { customerId, agentId, startTime, lastActivity }

// Typing indicators (hash with TTL)
// Key: typing:{sessionId}:{userType}
// Value: timestamp
// TTL: 5 seconds

// Socket ID to User ID mapping (hash)
// Key: socket:map
// Value: { socketId: { userId, userType } }
```

---

## 🔌 API Design

### REST API Endpoints

#### Agent Authentication

**POST /api/agent/login**
```javascript
Request:
{
  "agentCode": "ABC123XYZ"
}

Response (Success):
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "agent": {
    "id": 1,
    "name": "John Doe",
    "email": "john@goldkinen.com"
  }
}

Response (Error):
{
  "success": false,
  "message": "Invalid agent code"
}
```

**POST /api/agent/logout**
```javascript
Headers:
Authorization: Bearer <token>

Response:
{
  "success": true,
  "message": "Logged out successfully"
}
```

#### Customer Endpoints

**POST /api/customer/join**
```javascript
Request:
{
  "identifier": "+8801712345678", // phone or email
  "name": "Customer Name",
  "type": "phone" // or "email"
}

Response:
{
  "success": true,
  "sessionId": "sess_abc123xyz",
  "customerId": 123,
  "queuePosition": 2,
  "estimatedWaitMinutes": 5
}
```

**GET /api/customer/queue-status/:sessionId**
```javascript
Response:
{
  "success": true,
  "position": 1,
  "estimatedWaitMinutes": 2,
  "agentsOnline": 3,
  "agentsAvailable": 1
}
```

#### Agent Dashboard Endpoints

**GET /api/agent/dashboard**
```javascript
Headers:
Authorization: Bearer <token>

Response:
{
  "success": true,
  "agentStatus": "available",
  "currentChat": null,
  "waitingCustomers": [
    {
      "sessionId": "sess_123",
      "customerId": 456,
      "customerName": "John Doe",
      "identifier": "+8801712345678",
      "waitTime": "2m 30s",
      "position": 1
    }
  ],
  "statistics": {
    "onlineAgents": 3,
    "availableAgents": 2,
    "queueLength": 5
  }
}
```

**POST /api/agent/accept-customer**
```javascript
Headers:
Authorization: Bearer <token>

Request:
{
  "sessionId": "sess_123"
}

Response (Success):
{
  "success": true,
  "message": "Customer accepted",
  "sessionId": "sess_123",
  "customer": {
    "id": 456,
    "name": "John Doe",
    "identifier": "+8801712345678"
  }
}

Response (Error - already taken):
{
  "success": false,
  "message": "Customer has been accepted by another agent"
}
```

#### Chat Management

**GET /api/chat/history/:sessionId**
```javascript
Headers:
Authorization: Bearer <token>

Response:
{
  "success": true,
  "messages": [
    {
      "id": 1,
      "messageId": "msg_abc123",
      "senderType": "customer",
      "senderName": "John Doe",
      "text": "Hello, I need help",
      "timestamp": "2026-04-26T10:30:00Z",
      "isRead": true
    }
  ],
  "sessionInfo": {
    "startedAt": "2026-04-26T10:29:00Z",
    "status": "active"
  }
}
```

**POST /api/chat/end**
```javascript
Headers:
Authorization: Bearer <token>

Request:
{
  "sessionId": "sess_123",
  "endedBy": "agent" // or "customer"
}

Response:
{
  "success": true,
  "message": "Chat session ended",
  "duration": "15m 30s"
}
```

---

## 🔄 WebSocket Events

### Connection

**Client → Server: Connect**
```javascript
// Customer connects
socket.emit('customer:connect', {
  sessionId: 'sess_123',
  customerId: 456
});

// Agent connects
socket.emit('agent:connect', {
  token: 'jwt_token_here',
  agentId: 1
});
```

**Server → Client: Connected**
```javascript
socket.emit('connected', {
  success: true,
  userId: 123,
  userType: 'customer' // or 'agent'
});
```

### Queue Events

**Server → Agent: New Customer in Queue**
```javascript
socket.emit('queue:new_customer', {
  sessionId: 'sess_123',
  customer: {
    id: 456,
    name: 'John Doe',
    identifier: '+8801712345678',
    waitTime: '30s',
    position: 1
  }
});
```

**Server → Customer: Queue Update**
```javascript
socket.emit('queue:position_updated', {
  position: 1,
  estimatedWaitMinutes: 2
});
```

**Server → Customer: Agent Accepted**
```javascript
socket.emit('chat:accepted', {
  agent: {
    id: 1,
    name: 'Agent John'
  },
  sessionId: 'sess_123'
});
```

### Chat Events

**Client → Server: Send Message**
```javascript
socket.emit('message:send', {
  sessionId: 'sess_123',
  text: 'Hello, how can I help?',
  senderType: 'agent', // or 'customer'
  senderId: 1
});
```

**Server → Client: New Message**
```javascript
socket.emit('message:new', {
  messageId: 'msg_abc123',
  sessionId: 'sess_123',
  senderType: 'agent',
  senderName: 'Agent John',
  text: 'Hello, how can I help?',
  timestamp: '2026-04-26T10:30:00Z'
});
```

**Client → Server: Typing Indicator**
```javascript
socket.emit('typing:start', {
  sessionId: 'sess_123',
  userType: 'customer' // or 'agent'
});

socket.emit('typing:stop', {
  sessionId: 'sess_123',
  userType: 'customer'
});
```

**Server → Client: User Typing**
```javascript
socket.emit('typing:indicator', {
  userType: 'agent', // who is typing
  isTyping: true
});
```

### Session Events

**Client → Server: End Chat**
```javascript
socket.emit('chat:end', {
  sessionId: 'sess_123',
  endedBy: 'agent'
});
```

**Server → Client: Chat Ended**
```javascript
socket.emit('chat:ended', {
  sessionId: 'sess_123',
  endedBy: 'agent',
  duration: '15m 30s'
});
```

**Server → Agent: Status Update**
```javascript
socket.emit('agent:status_changed', {
  status: 'available' // or 'busy', 'offline'
});
```

---

## 💻 Frontend Architecture

### Project Structure

```
frontend/
├── public/
│   ├── favicon.ico
│   └── notification-sound.mp3
├── src/
│   ├── app/                      # Next.js app directory
│   │   ├── customer/
│   │   │   ├── page.tsx          # Customer chat page
│   │   │   └── layout.tsx
│   │   ├── agent/
│   │   │   ├── login/
│   │   │   │   └── page.tsx      # Agent login
│   │   │   ├── dashboard/
│   │   │   │   └── page.tsx      # Agent dashboard
│   │   │   └── layout.tsx
│   │   └── layout.tsx            # Root layout
│   ├── components/
│   │   ├── chat/
│   │   │   ├── ChatInterface.tsx
│   │   │   ├── MessageList.tsx
│   │   │   ├── MessageInput.tsx
│   │   │   └── TypingIndicator.tsx
│   │   ├── agent/
│   │   │   ├── QueueList.tsx
│   │   │   ├── CustomerCard.tsx
│   │   │   └── AgentStatus.tsx
│   │   ├── customer/
│   │   │   ├── JoinForm.tsx
│   │   │   └── WaitingRoom.tsx
│   │   └── ui/                   # Reusable UI components
│   │       ├── Button.tsx
│   │       ├── Input.tsx
│   │       └── Card.tsx
│   ├── lib/
│   │   ├── socket.ts             # Socket.io client setup
│   │   ├── api.ts                # API client (Axios)
│   │   └── utils.ts              # Helper functions
│   ├── hooks/
│   │   ├── useSocket.ts          # WebSocket hook
│   │   ├── useChat.ts            # Chat logic hook
│   │   └── useQueue.ts           # Queue management hook
│   ├── store/
│   │   ├── agentStore.ts         # Agent state
│   │   ├── chatStore.ts          # Chat state
│   │   └── queueStore.ts         # Queue state
│   ├── types/
│   │   ├── agent.ts
│   │   ├── customer.ts
│   │   ├── message.ts
│   │   └── socket.ts
│   └── styles/
│       └── globals.css           # Global styles
├── package.json
├── tsconfig.json
└── next.config.js
```

### Key React Components

#### Customer Chat Interface
```typescript
// src/components/chat/ChatInterface.tsx
import { useSocket } from '@/hooks/useSocket';
import { useChat } from '@/hooks/useChat';

export default function ChatInterface({ sessionId, customerId }) {
  const { messages, sendMessage, isConnected } = useChat(sessionId);
  const { typingStatus } = useSocket();

  return (
    <div className="chat-container">
      <MessageList messages={messages} />
      {typingStatus && <TypingIndicator user={typingStatus.user} />}
      <MessageInput onSend={sendMessage} disabled={!isConnected} />
    </div>
  );
}
```

#### Agent Queue List
```typescript
// src/components/agent/QueueList.tsx
import { useQueue } from '@/hooks/useQueue';

export default function QueueList({ agentId }) {
  const { waitingCustomers, acceptCustomer } = useQueue();

  return (
    <div className="queue-list">
      {waitingCustomers.map(customer => (
        <CustomerCard
          key={customer.sessionId}
          customer={customer}
          onAccept={() => acceptCustomer(customer.sessionId)}
        />
      ))}
    </div>
  );
}
```

### State Management Example (Zustand)

```typescript
// src/store/chatStore.ts
import { create } from 'zustand';

interface ChatState {
  messages: Message[];
  currentSession: string | null;
  isTyping: boolean;
  addMessage: (message: Message) => void;
  setTyping: (isTyping: boolean) => void;
}

export const useChatStore = create<ChatState>((set) => ({
  messages: [],
  currentSession: null,
  isTyping: false,
  addMessage: (message) =>
    set((state) => ({ messages: [...state.messages, message] })),
  setTyping: (isTyping) => set({ isTyping }),
}));
```

---

## 🔧 Backend Architecture

### Project Structure

```
backend/
├── src/
│   ├── config/
│   │   ├── database.ts           # PostgreSQL connection
│   │   ├── redis.ts              # Redis connection
│   │   └── socket.ts             # Socket.io setup
│   ├── controllers/
│   │   ├── agentController.ts    # Agent endpoints
│   │   ├── customerController.ts # Customer endpoints
│   │   └── chatController.ts     # Chat endpoints
│   ├── middleware/
│   │   ├── auth.ts               # JWT verification
│   │   ├── validation.ts         # Request validation
│   │   └── errorHandler.ts       # Error handling
│   ├── models/
│   │   ├── Agent.ts              # Agent model
│   │   ├── Customer.ts           # Customer model
│   │   ├── ChatSession.ts        # Session model
│   │   └── Message.ts            # Message model
│   ├── services/
│   │   ├── agentService.ts       # Agent business logic
│   │   ├── queueService.ts       # Queue management
│   │   ├── chatService.ts        # Chat logic
│   │   └── notificationService.ts # Notifications
│   ├── socket/
│   │   ├── handlers/
│   │   │   ├── agentHandler.ts   # Agent socket events
│   │   │   ├── customerHandler.ts # Customer socket events
│   │   │   └── chatHandler.ts    # Chat socket events
│   │   └── index.ts              # Socket setup
│   ├── routes/
│   │   ├── agentRoutes.ts        # Agent API routes
│   │   ├── customerRoutes.ts     # Customer API routes
│   │   └── chatRoutes.ts         # Chat API routes
│   ├── utils/
│   │   ├── logger.ts             # Winston logger
│   │   ├── jwt.ts                # JWT utilities
│   │   └── validators.ts         # Validation schemas
│   ├── types/
│   │   └── index.ts              # TypeScript types
│   ├── app.ts                    # Express app setup
│   └── server.ts                 # Server entry point
├── prisma/                       # If using Prisma ORM
│   └── schema.prisma
├── .env.example
├── package.json
├── tsconfig.json
└── Dockerfile
```

### Core Backend Services

#### Queue Service
```typescript
// src/services/queueService.ts
import redis from '@/config/redis';
import { ChatSession } from '@/models/ChatSession';

export class QueueService {
  async addToQueue(sessionId: string): Promise<number> {
    const timestamp = Date.now();
    await redis.zadd('queue:waiting', timestamp, sessionId);
    const position = await redis.zrank('queue:waiting', sessionId);
    return position + 1;
  }

  async getNextInQueue(): Promise<string | null> {
    const sessions = await redis.zrange('queue:waiting', 0, 0);
    return sessions[0] || null;
  }

  async removeFromQueue(sessionId: string): Promise<void> {
    await redis.zrem('queue:waiting', sessionId);
  }

  async getQueuePosition(sessionId: string): Promise<number> {
    const position = await redis.zrank('queue:waiting', sessionId);
    return position !== null ? position + 1 : -1;
  }

  async getQueueLength(): Promise<number> {
    return await redis.zcard('queue:waiting');
  }
}
```

#### Agent Service
```typescript
// src/services/agentService.ts
import { Agent } from '@/models/Agent';
import redis from '@/config/redis';

export class AgentService {
  async authenticateAgent(agentCode: string): Promise<Agent | null> {
    const agent = await Agent.findByCode(agentCode);
    if (!agent || !agent.is_active) return null;
    
    await agent.updateLastLogin();
    return agent;
  }

  async setAgentOnline(agentId: number, socketId: string): Promise<void> {
    await redis.sadd('agents:online', agentId.toString());
    await redis.sadd('agents:available', agentId.toString());
    await redis.hset('agent:sessions', agentId.toString(), JSON.stringify({
      status: 'online',
      socketId,
      lastActivity: Date.now()
    }));
  }

  async setAgentBusy(agentId: number): Promise<void> {
    await redis.srem('agents:available', agentId.toString());
    await redis.sadd('agents:busy', agentId.toString());
  }

  async setAgentAvailable(agentId: number): Promise<void> {
    await redis.srem('agents:busy', agentId.toString());
    await redis.sadd('agents:available', agentId.toString());
  }

  async getAvailableAgents(): Promise<string[]> {
    return await redis.smembers('agents:available');
  }
}
```

#### Chat Service
```typescript
// src/services/chatService.ts
import { ChatSession } from '@/models/ChatSession';
import { Message } from '@/models/Message';

export class ChatService {
  async startChatSession(
    sessionId: string,
    customerId: number,
    agentId: number
  ): Promise<ChatSession> {
    const session = await ChatSession.create({
      session_id: sessionId,
      customer_id: customerId,
      agent_id: agentId,
      status: 'active',
      started_at: new Date()
    });
    return session;
  }

  async saveMessage(
    sessionId: string,
    senderId: number,
    senderType: 'agent' | 'customer',
    text: string
  ): Promise<Message> {
    const message = await Message.create({
      message_id: `msg_${Date.now()}_${Math.random()}`,
      session_id: sessionId,
      sender_id: senderId,
      sender_type: senderType,
      message_text: text,
      message_type: 'text'
    });
    return message;
  }

  async endChatSession(
    sessionId: string,
    endedBy: 'agent' | 'customer' | 'system'
  ): Promise<void> {
    const session = await ChatSession.findBySessionId(sessionId);
    if (session) {
      await session.end(endedBy);
    }
  }

  async getChatHistory(sessionId: string): Promise<Message[]> {
    return await Message.findBySessionId(sessionId);
  }
}
```

---

## 🔐 Security Implementation

### JWT Authentication

```typescript
// src/utils/jwt.ts
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';
const JWT_EXPIRY = '8h';

export function generateToken(agentId: number, agentCode: string): string {
  return jwt.sign(
    { agentId, agentCode },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRY }
  );
}

export function verifyToken(token: string): any {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch (error) {
    throw new Error('Invalid token');
  }
}

// Middleware
export function authenticateJWT(req, res, next) {
  const token = req.headers.authorization?.replace('Bearer ', '');
  
  if (!token) {
    return res.status(401).json({ message: 'No token provided' });
  }

  try {
    const decoded = verifyToken(token);
    req.agent = decoded;
    next();
  } catch (error) {
    return res.status(403).json({ message: 'Invalid token' });
  }
}
```

### Input Validation

```typescript
// src/middleware/validation.ts
import Joi from 'joi';

export const validateAgentLogin = (req, res, next) => {
  const schema = Joi.object({
    agentCode: Joi.string().min(8).max(50).required()
  });

  const { error } = schema.validate(req.body);
  if (error) {
    return res.status(400).json({ message: error.details[0].message });
  }
  next();
};

export const validateCustomerJoin = (req, res, next) => {
  const schema = Joi.object({
    identifier: Joi.string().required(),
    name: Joi.string().max(100).optional(),
    type: Joi.string().valid('phone', 'email').required()
  });

  const { error } = schema.validate(req.body);
  if (error) {
    return res.status(400).json({ message: error.details[0].message });
  }
  next();
};
```

### SQL Injection Prevention

```typescript
// Using parameterized queries with pg library
import { Pool } from 'pg';

const pool = new Pool({
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD
});

// Safe query
async function getCustomerById(id: number) {
  const query = 'SELECT * FROM customers WHERE id = $1';
  const result = await pool.query(query, [id]);
  return result.rows[0];
}
```

---

## 🚀 Deployment Architecture

### Docker Setup

**docker-compose.yml**
```yaml
version: '3.8'

services:
  postgres:
    image: postgres:15
    environment:
      POSTGRES_DB: goldkinen_chat
      POSTGRES_USER: chatuser
      POSTGRES_PASSWORD: ${DB_PASSWORD}
    volumes:
      - postgres_data:/var/lib/postgresql/data
    ports:
      - "5432:5432"
    networks:
      - chat_network

  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"
    volumes:
      - redis_data:/data
    networks:
      - chat_network

  backend:
    build: ./backend
    environment:
      NODE_ENV: production
      DB_HOST: postgres
      DB_NAME: goldkinen_chat
      REDIS_HOST: redis
      JWT_SECRET: ${JWT_SECRET}
    ports:
      - "3001:3001"
    depends_on:
      - postgres
      - redis
    networks:
      - chat_network

  frontend:
    build: ./frontend
    environment:
      NEXT_PUBLIC_API_URL: http://backend:3001
      NEXT_PUBLIC_WS_URL: ws://backend:3001
    ports:
      - "3000:3000"
    depends_on:
      - backend
    networks:
      - chat_network

  nginx:
    image: nginx:alpine
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf
      - ./ssl:/etc/nginx/ssl
    depends_on:
      - frontend
      - backend
    networks:
      - chat_network

volumes:
  postgres_data:
  redis_data:

networks:
  chat_network:
    driver: bridge
```

### Nginx Configuration

```nginx
# nginx.conf
upstream frontend {
    server frontend:3000;
}

upstream backend {
    server backend:3001;
}

server {
    listen 80;
    server_name chat.goldkinen.com;

    location / {
        proxy_pass http://frontend;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }

    location /api {
        proxy_pass http://backend;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }

    location /socket.io {
        proxy_pass http://backend;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
    }
}
```

---

## 📊 Performance Optimization

### Backend Optimizations

1. **Connection Pooling**
```typescript
// PostgreSQL connection pool
const pool = new Pool({
  max: 20, // Maximum number of clients
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});
```

2. **Redis Caching**
```typescript
// Cache frequently accessed data
async function getAgent(agentId: number) {
  const cacheKey = `agent:${agentId}`;
  
  // Try cache first
  const cached = await redis.get(cacheKey);
  if (cached) return JSON.parse(cached);
  
  // Fetch from database
  const agent = await Agent.findById(agentId);
  
  // Cache for 5 minutes
  await redis.setex(cacheKey, 300, JSON.stringify(agent));
  
  return agent;
}
```

3. **Database Indexing**
- All foreign keys indexed
- Frequently queried columns indexed
- Composite indexes for common query patterns

### Frontend Optimizations

1. **Code Splitting**
```typescript
// Next.js automatic code splitting
const AgentDashboard = dynamic(() => import('@/components/agent/Dashboard'), {
  loading: () => <p>Loading...</p>
});
```

2. **Message Virtualization**
```typescript
// For long message lists
import { FixedSizeList } from 'react-window';

<FixedSizeList
  height={600}
  itemCount={messages.length}
  itemSize={80}
>
  {({ index, style }) => (
    <MessageItem message={messages[index]} style={style} />
  )}
</FixedSizeList>
```

3. **Debouncing Typing Indicators**
```typescript
const debouncedTyping = useMemo(
  () =>
    debounce(() => {
      socket.emit('typing:start', { sessionId });
    }, 300),
  [sessionId]
);
```

---

## 📈 Monitoring & Logging

### Winston Logger Setup

```typescript
// src/utils/logger.ts
import winston from 'winston';

const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.json()
  ),
  transports: [
    new winston.transports.File({ filename: 'error.log', level: 'error' }),
    new winston.transports.File({ filename: 'combined.log' }),
  ],
});

if (process.env.NODE_ENV !== 'production') {
  logger.add(new winston.transports.Console({
    format: winston.format.simple(),
  }));
}

export default logger;
```

### Error Tracking with Sentry

```typescript
// src/utils/sentry.ts
import * as Sentry from '@sentry/node';

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  environment: process.env.NODE_ENV,
  tracesSampleRate: 1.0,
});

// Error handler middleware
export function sentryErrorHandler(err, req, res, next) {
  Sentry.captureException(err);
  res.status(500).json({ message: 'Internal server error' });
}
```

### Metrics Collection

```typescript
// Track key metrics
- Active connections (WebSocket)
- Messages per second
- Average response time
- Queue length over time
- Agent utilization rate
- Customer wait times
```

---

## 🧪 Testing Strategy

### Unit Testing (Jest)

```typescript
// __tests__/services/queueService.test.ts
import { QueueService } from '@/services/queueService';

describe('QueueService', () => {
  let queueService: QueueService;

  beforeEach(() => {
    queueService = new QueueService();
  });

  test('should add customer to queue', async () => {
    const sessionId = 'sess_test123';
    const position = await queueService.addToQueue(sessionId);
    expect(position).toBeGreaterThan(0);
  });

  test('should get next in queue (FIFO)', async () => {
    await queueService.addToQueue('sess_1');
    await queueService.addToQueue('sess_2');
    const next = await queueService.getNextInQueue();
    expect(next).toBe('sess_1');
  });
});
```

### Integration Testing

```typescript
// __tests__/api/agent.test.ts
import request from 'supertest';
import app from '@/app';

describe('Agent API', () => {
  test('POST /api/agent/login with valid code', async () => {
    const response = await request(app)
      .post('/api/agent/login')
      .send({ agentCode: 'VALID_CODE_123' });

    expect(response.status).toBe(200);
    expect(response.body).toHaveProperty('token');
  });

  test('POST /api/agent/login with invalid code', async () => {
    const response = await request(app)
      .post('/api/agent/login')
      .send({ agentCode: 'INVALID' });

    expect(response.status).toBe(401);
  });
});
```

### E2E Testing (Playwright)

```typescript
// e2e/customer-flow.spec.ts
import { test, expect } from '@playwright/test';

test('customer can join chat and send message', async ({ page }) => {
  await page.goto('http://localhost:3000/customer');
  
  // Fill join form
  await page.fill('input[name="phone"]', '+8801712345678');
  await page.fill('input[name="name"]', 'Test Customer');
  await page.click('button[type="submit"]');
  
  // Wait for agent acceptance (mock this in test)
  await page.waitForSelector('.chat-interface');
  
  // Send message
  await page.fill('textarea[name="message"]', 'Hello!');
  await page.click('button[aria-label="Send"]');
  
  // Verify message appears
  await expect(page.locator('.message-item').last()).toContainText('Hello!');
});
```

---

## 📦 Deployment Process

### Step-by-Step Deployment

**1. Environment Setup**
```bash
# Create .env file
DB_HOST=localhost
DB_NAME=goldkinen_chat
DB_USER=chatuser
DB_PASSWORD=secure_password
REDIS_HOST=localhost
JWT_SECRET=your_jwt_secret_key
SENTRY_DSN=your_sentry_dsn
NODE_ENV=production
```

**2. Database Setup**
```bash
# Create database
createdb goldkinen_chat

# Run migrations
npm run migrate

# Seed initial agent codes
npm run seed
```

**3. Build Applications**
```bash
# Build backend
cd backend
npm run build

# Build frontend
cd ../frontend
npm run build
```

**4. Docker Deployment**
```bash
# Build and start all services
docker-compose up -d

# Check logs
docker-compose logs -f

# Check status
docker-compose ps
```

**5. SSL Setup (Let's Encrypt)**
```bash
# Install certbot
apt-get install certbot python3-certbot-nginx

# Get SSL certificate
certbot --nginx -d chat.goldkinen.com

# Auto-renewal
certbot renew --dry-run
```

---

## 🔄 CI/CD Pipeline

### GitHub Actions Workflow

```yaml
# .github/workflows/deploy.yml
name: Deploy to Production

on:
  push:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - name: Run tests
        run: |
          npm install
          npm test

  build:
    needs: test
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - name: Build Docker images
        run: docker-compose build

  deploy:
    needs: build
    runs-on: ubuntu-latest
    steps:
      - name: Deploy to server
        run: |
          ssh user@server 'cd /app && git pull && docker-compose up -d'
```

---

## 📊 Database Backup Strategy

```bash
# Automated daily backups
#!/bin/bash
# backup.sh

DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_DIR="/backups/postgres"
DB_NAME="goldkinen_chat"

# Create backup
pg_dump $DB_NAME | gzip > $BACKUP_DIR/backup_$DATE.sql.gz

# Keep only last 30 days
find $BACKUP_DIR -type f -mtime +30 -delete

# Upload to S3 (optional)
aws s3 cp $BACKUP_DIR/backup_$DATE.sql.gz s3://goldkinen-backups/
```

---

## 🎯 Development Roadmap

### Phase 1: MVP (Weeks 1-4)
- ✅ Database setup
- ✅ Backend API development
- ✅ WebSocket implementation
- ✅ Frontend UI development
- ✅ Basic testing

### Phase 2: Testing & Refinement (Week 5-6)
- ✅ Integration testing
- ✅ E2E testing
- ✅ Performance optimization
- ✅ Bug fixes
- ✅ UI/UX improvements

### Phase 3: Deployment (Week 7)
- ✅ Server setup
- ✅ Docker configuration
- ✅ SSL certificate
- ✅ Production deployment
- ✅ Monitoring setup

### Phase 4: Launch (Week 8)
- ✅ Beta testing with real agents
- ✅ User training
- ✅ Documentation
- ✅ Production launch
- ✅ Post-launch monitoring

---

## 🔧 Development Environment Setup

### Prerequisites
```bash
- Node.js 20+ LTS
- PostgreSQL 15+
- Redis 7+
- Docker & Docker Compose
- Git
```

### Local Setup

**1. Clone Repository**
```bash
git clone https://github.com/goldkinen/customer-chat.git
cd customer-chat
```

**2. Install Dependencies**
```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

**3. Database Setup**
```bash
# Start PostgreSQL and Redis
docker-compose up postgres redis -d

# Create database
createdb goldkinen_chat_dev

# Run migrations
cd backend
npm run migrate:dev
```

**4. Environment Variables**
```bash
# backend/.env.development
DB_HOST=localhost
DB_NAME=goldkinen_chat_dev
DB_USER=postgres
DB_PASSWORD=postgres
REDIS_HOST=localhost
JWT_SECRET=dev_secret_key
PORT=3001

# frontend/.env.local
NEXT_PUBLIC_API_URL=http://localhost:3001
NEXT_PUBLIC_WS_URL=ws://localhost:3001
```

**5. Start Development Servers**
```bash
# Terminal 1: Backend
cd backend
npm run dev

# Terminal 2: Frontend
cd frontend
npm run dev
```

**6. Access Application**
- Customer UI: http://localhost:3000/customer
- Agent UI: http://localhost:3000/agent/login
- API Docs: http://localhost:3001/api-docs

---

## 📚 Additional Documentation

### API Documentation
- Auto-generated with Swagger UI
- Available at `/api-docs` endpoint
- Updated automatically from code comments

### Code Comments
```typescript
/**
 * Adds a customer to the waiting queue
 * @param sessionId - Unique session identifier
 * @returns Position in queue (1-indexed)
 * @throws Error if queue is full
 */
async addToQueue(sessionId: string): Promise<number> {
  // Implementation
}
```

---

## ✅ Technical Requirements Checklist

### Backend
- [x] Node.js + Express + TypeScript
- [x] WebSocket with Socket.io
- [x] PostgreSQL database
- [x] Redis for caching/sessions
- [x] JWT authentication
- [x] Input validation
- [x] Error handling
- [x] Logging (Winston)
- [x] API documentation (Swagger)

### Frontend
- [x] Next.js + React + TypeScript
- [x] Real-time updates (Socket.io)
- [x] Responsive design (Tailwind)
- [x] State management (Zustand)
- [x] Form validation
- [x] Error boundaries
- [x] Loading states
- [x] Notifications

### DevOps
- [x] Docker containerization
- [x] Docker Compose for local dev
- [x] Nginx reverse proxy
- [x] SSL/TLS encryption
- [x] CI/CD pipeline
- [x] Automated backups
- [x] Monitoring & logging
- [x] Error tracking (Sentry)

### Testing
- [x] Unit tests (Jest)
- [x] Integration tests (Supertest)
- [x] E2E tests (Playwright)
- [x] Load testing plan

---

## 🚀 Ready to Build!

This technical design document provides a complete blueprint for implementing the Gold Kinen Customer Support Chat System.

### Next Steps:
1. ✅ Get approval on this technical design
2. ✅ Set up development environment
3. ✅ Start Sprint 1 (Backend foundation)
4. ✅ Start Sprint 2 (Frontend + integration)
5. ✅ Testing & deployment

**Estimated Timeline: 8 weeks**

**Any questions or clarifications needed? Let's build this! 🎉**
