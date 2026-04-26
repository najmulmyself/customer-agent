# 🚀 Gold Kinen Customer Support Chat System

**Status:** ✅ Week 3-4 Backend Complete | 🚧 Week 3-4 Frontend In Progress  
**Version:** 2.0.0  
**Started:** April 26, 2026

---

## 📋 Quick Links

- **[START_HERE.md](./START_HERE.md)** - 🚀 Start here for setup and testing
- **[WEEK3_SUMMARY.md](./WEEK3_SUMMARY.md)** - 📊 Current status and progress
- **[REQUIREMENTS.md](./REQUIREMENTS.md)** - Business requirements
- **[TECHNICAL_DESIGN.md](./TECHNICAL_DESIGN.md)** - Technical specifications
- **[WEEK3_4_PLAN.md](./WEEK3_4_PLAN.md)** - Frontend implementation plan
- **[WEEK3_4_TESTING.md](./WEEK3_4_TESTING.md)** - Testing guide for Week 3-4
- **[CHALLENGES.md](./CHALLENGES.md)** - Problems & solutions

---

## 🎯 Project Overview

A real-time customer support chat system for Gold Kinen, connecting customers with human support agents through a web-based interface.

**Key Features:**
- ✅ Agent authentication with secret codes
- ✅ FIFO customer queue management
- ✅ Real-time bidirectional messaging
- ✅ Agent dashboard for managing chats
- ✅ Mobile-responsive design
- ✅ WebSocket-powered instant communication
- ✅ **Chat history & persistence** ✨
- ✅ **Customer rating system** ✨
- ✅ **Agent analytics dashboard** ✨
- ✅ **Performance tracking** ✨

---

## 🛠️ Tech Stack

### Backend
- **Runtime:** Node.js 20+ with TypeScript
- **Framework:** Express.js
- **WebSocket:** Socket.io
- **Database:** PostgreSQL 15
- **Cache:** Redis 7
- **Auth:** JWT

### Frontend
- **Framework:** Next.js 14 with React 18
- **Language:** TypeScript
- **Styling:** Tailwind CSS
- **State:** Zustand
- **Real-time:** Socket.io-client

### DevOps
- **Containerization:** Docker & Docker Compose
- **Reverse Proxy:** Nginx
- **CI/CD:** GitHub Actions (planned)

---

## 🚀 Quick Start

### Prerequisites

- Node.js 20+
- PostgreSQL 15+
- Redis 7+
- Docker & Docker Compose (optional)

### Option 1: Docker (Recommended)

```bash
# Start all services
docker-compose up

# Backend: http://localhost:3001
# Frontend: http://localhost:3000
# Database: localhost:5432
# Redis: localhost:6379
```

### Option 2: Manual Setup

#### 1. Install Dependencies

```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

#### 2. Setup Environment Variables

```bash
# Backend
cd backend
cp .env.example .env

# Frontend
cd ../frontend
cp .env.local.example .env.local
```

#### 3. Setup Database

```bash
# Create database
createdb goldkinen_chat_dev

# Run schema
psql -U postgres -d goldkinen_chat_dev -f backend/schema.sql
```

#### 4. Start Services

```bash
# Terminal 1: Backend
cd backend
npm run dev

# Terminal 2: Frontend
cd frontend
npm run dev

# Terminal 3: Redis
redis-server
```

---

## 📁 Project Structure

```
customer-agent/
├── backend/                # Backend API server
│   ├── src/
│   │   ├── config/        # Configuration files
│   │   ├── controllers/   # Request handlers
│   │   ├── middleware/    # Express middleware
│   │   ├── models/        # Data models
│   │   ├── routes/        # API routes
│   │   ├── services/      # Business logic
│   │   ├── socket/        # WebSocket handlers
│   │   ├── types/         # TypeScript types
│   │   ├── utils/         # Utilities
│   │   └── server.ts      # Main server
│   ├── tests/             # Test files
│   ├── schema.sql         # Database schema
│   └── package.json
│
├── frontend/              # Frontend web app
│   ├── src/
│   │   ├── app/          # Next.js pages
│   │   ├── components/   # React components
│   │   ├── lib/          # Utilities
│   │   ├── hooks/        # Custom hooks
│   │   ├── store/        # State management
│   │   └── styles/       # Global styles
│   └── package.json
│
├── docker-compose.yml     # Docker services
├── START_HERE.md          # Navigation guide
├── REQUIREMENTS.md        # Business requirements
├── TECHNICAL_DESIGN.md    # Technical specs
├── CHALLENGES.md          # Solutions to challenges
└── README.md             # This file
```

---

## 🎓 Access the Application

### Home Page
- **URL:** http://localhost:3000
- **Links to:** Customer chat & Agent login

### Customer Interface
- **URL:** http://localhost:3000/customer
- **Purpose:** Customers join queue and chat with agents

### Agent Login
- **URL:** http://localhost:3000/agent/login
- **Test Codes:** AGENT001, AGENT002, AGENT003
- **Purpose:** Agents login to handle customer chats

### Agent Dashboard
- **URL:** http://localhost:3000/agent/dashboard
- **Purpose:** View queue, accept customers, handle chats
- **Access:** After successful agent login

### API Health Check
- **URL:** http://localhost:3001/health
- **Response:** Server status and uptime

---

## 📊 Default Data

### Agent Codes (For Testing)
```
AGENT001 - Agent One (agent1@goldkinen.com)
AGENT002 - Agent Two (agent2@goldkinen.com)
AGENT003 - Agent Three (agent3@goldkinen.com)
```

These codes are seeded in the database by the schema.sql file.

---

## 🧪 Testing

```bash
# Backend tests
cd backend
npm test

# Frontend tests (coming soon)
cd frontend
npm test
```

---

## 📝 Development Workflow

### Phase 1 (Weeks 1-4) - Current
- [x] Week 1: Project structure & setup
- [ ] Week 2: Agent authentication & dashboard
- [ ] Week 3: Customer queue & chat interface
- [ ] Week 4: Real-time messaging & WebSocket

### Phase 2 (Weeks 5-6)
- [ ] Week 5: Testing & bug fixes
- [ ] Week 6: Performance optimization

### Phase 3 (Weeks 7-8)
- [ ] Week 7: Production deployment
- [ ] Week 8: Beta testing & launch

---

## 🔧 Available Scripts

### Backend
```bash
npm run dev      # Start development server
npm run build    # Build for production
npm start        # Start production server
npm test         # Run tests
npm run lint     # Lint code
```

### Frontend
```bash
npm run dev      # Start development server
npm run build    # Build for production
npm start        # Start production server
npm run lint     # Lint code
```

---

## 🌍 Environment Variables

### Backend (.env)
```env
NODE_ENV=development
PORT=3001
DB_HOST=localhost
DB_NAME=goldkinen_chat_dev
DB_USER=postgres
DB_PASSWORD=postgres
REDIS_HOST=localhost
JWT_SECRET=your_secret_key
```

### Frontend (.env.local)
```env
NEXT_PUBLIC_API_URL=http://localhost:3001
NEXT_PUBLIC_WS_URL=ws://localhost:3001
```

---

## 🐛 Troubleshooting

### Database Connection Issues
```bash
# Check PostgreSQL is running
pg_isready

# Restart PostgreSQL
brew services restart postgresql  # macOS
sudo systemctl restart postgresql # Linux
```

### Redis Connection Issues
```bash
# Check Redis is running
redis-cli ping

# Restart Redis
brew services restart redis  # macOS
sudo systemctl restart redis # Linux
```

### Port Already in Use
```bash
# Find and kill process on port 3000
lsof -ti:3000 | xargs kill -9

# Find and kill process on port 3001
lsof -ti:3001 | xargs kill -9
```

---

## 📞 Support & Contact

**Project Lead:** Gold Kinen Dev Team  
**Email:** info@goldkinen.com  
**Documentation:** See `START_HERE.md`

---

## 📄 License

Proprietary - Gold Kinen Ltd. All rights reserved.

---

## ✅ What's Next?

**Current Phase:** Phase 1, Week 1 Complete ✅

**Next Steps (Week 2):**
1. Implement agent authentication with JWT
2. Create agent service for login/logout
3. Build queue management service
4. Develop agent dashboard backend logic
5. Connect frontend to backend APIs

---

**🎉 Project Setup Complete! Ready to start building features! 🚀**

**To continue development, see [TECHNICAL_DESIGN.md](./TECHNICAL_DESIGN.md) for detailed implementation guide.**
