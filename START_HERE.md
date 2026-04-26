# 🚀 Gold Kinen Customer Service Agent - Start Here

## 📋 Quick Overview

This is a real-time customer service chat system for Gold Kinen, featuring:
- **Real-time messaging** between customers and agents
- **Queue management** (FIFO - First In First Out)
- **Multiple agents** working simultaneously
- **Message persistence** (chat history saved)
- **WebSocket communication** for instant updates

## 🎯 Current Status: **Week 2 Complete** ✅

### ✅ Working Features
- Agent login with secret codes
- Customer queue system
- Real-time bidirectional chat
- Message persistence across page refreshes
- Typing indicators
- Agent can end sessions
- Multiple agent support

## 🚀 Quick Start (5 minutes)

### 1. Prerequisites
Make sure you have running:
- **Node.js** (v18+)
- **PostgreSQL** (v14+)
- **Redis** (v6+)

### 2. Setup Database (One-time)
```bash
# Create database
createdb goldkinen_chat_dev

# Run schema
cd backend
npm run setup:db

# Seed agents
npm run setup:agents
```

### 3. Start Services
```bash
# Terminal 1 - Backend
cd backend
npm install  # first time only
npm run dev

# Terminal 2 - Frontend
cd frontend
npm install  # first time only
npm run dev

# Terminal 3 - Redis (if not already running)
redis-server
```

### 4. Test It Out!

**Open 2 browsers:**

**Browser 1 (Agent):**
1. Go to: http://192.168.0.246:3000/agent/login
2. Enter code: `GK001`
3. Wait for customers...

**Browser 2 (Customer):**
1. Go to: http://192.168.0.246:3000/customer
2. Enter name: "John Doe"
3. Enter email: "john@test.com"
4. Click "Join Queue"

**Back to Browser 1 (Agent):**
1. See "John Doe" in queue
2. Click "Accept"
3. Start chatting!

## 📁 Project Structure

```
customer-agent/
├── backend/                    # Node.js + Express + Socket.IO
│   ├── src/
│   │   ├── controllers/       # Request handlers
│   │   ├── services/          # Business logic
│   │   ├── routes/            # API routes
│   │   ├── socket/            # WebSocket handlers
│   │   └── config/            # Database, Redis config
│   └── package.json
│
├── frontend/                   # Next.js 14 + TypeScript
│   ├── src/
│   │   ├── app/
│   │   │   ├── customer/     # Customer pages
│   │   │   └── agent/        # Agent pages
│   │   └── lib/              # API utilities
│   └── package.json
│
└── Documentation/
    ├── README.md                    # Project overview
    ├── REQUIREMENTS.md              # Non-technical requirements
    ├── TECHNICAL_DESIGN.md          # Technical architecture
    ├── WEEK2_SUMMARY.md            # Week 2 features
    ├── QUICK_TEST_REFERENCE.md     # Testing guide
    └── START_HERE.md               # This file
```

## 🔑 Default Agent Codes

- `GK001` - Agent 1
- `GK002` - Agent 2
- `GK003` - Agent 3

## 🌐 URLs

- **Frontend**: http://192.168.0.246:3000
- **Backend API**: http://192.168.0.246:3001
- **Customer Portal**: http://192.168.0.246:3000/customer
- **Agent Login**: http://192.168.0.246:3000/agent/login

## 📖 Important Documentation

1. **[REQUIREMENTS.md](REQUIREMENTS.md)** - What the system does (non-technical)
2. **[TECHNICAL_DESIGN.md](TECHNICAL_DESIGN.md)** - How it's built (technical)
3. **[WEEK2_SUMMARY.md](WEEK2_SUMMARY.md)** - Current implementation status
4. **[QUICK_TEST_REFERENCE.md](QUICK_TEST_REFERENCE.md)** - Testing scenarios

## 🐛 Troubleshooting

### Backend won't start
```bash
# Check if port 3001 is in use
lsof -ti:3001

# Kill process if needed
kill -9 $(lsof -ti:3001)
```

### Frontend won't start
```bash
# Check if port 3000 is in use
lsof -ti:3000

# Kill process if needed
kill -9 $(lsof -ti:3000)
```

### Database connection error
```bash
# Check PostgreSQL is running
pg_isready

# Start PostgreSQL (macOS)
brew services start postgresql@14
```

### Redis connection error
```bash
# Check Redis is running
redis-cli ping
# Should return: PONG

# Start Redis (macOS)
brew services start redis
```

### Messages not being delivered
1. Check browser console for errors
2. Check backend console for Socket.IO connections
3. Verify customer ID is in sessionStorage (F12 > Application > Session Storage)
4. Try refreshing both browser windows

## 📊 Monitoring

### Check Database
```bash
# Connect to database
psql goldkinen_chat_dev

# See recent chats
SELECT * FROM chat_sessions ORDER BY created_at DESC LIMIT 5;

# See recent messages
SELECT * FROM messages ORDER BY created_at DESC LIMIT 10;
```

### Check Redis Queue
```bash
redis-cli
LLEN customer_queue
LRANGE customer_queue 0 -1
```

### View Logs
```bash
# Backend logs (real-time)
cd backend && npm run dev

# Look for:
# ✅ Server running on port 3001
# ✅ Database connected
# ✅ Redis connected
# ✅ Socket.IO handlers configured
```

## 🎯 Next Steps (Week 3-4)

- [ ] File/image attachments
- [ ] Customer satisfaction ratings
- [ ] Analytics dashboard
- [ ] Agent performance metrics
- [ ] Message read receipts
- [ ] Chat history export

## 💡 Tips

- **Multiple agents**: Open different browsers (Chrome, Firefox, Safari) or use incognito mode
- **Testing queue**: Open multiple customer tabs to test queue ordering
- **Reset data**: See QUICK_TEST_REFERENCE.md for SQL reset commands
- **Debug mode**: Check browser console and backend terminal for detailed logs

## 🤝 Support

For questions or issues:
1. Check [QUICK_TEST_REFERENCE.md](QUICK_TEST_REFERENCE.md) for common issues
2. Review backend console logs
3. Check browser console for errors
4. Verify database and Redis are running

## ✨ Key Features Implemented

### Real-time Communication
- Instant message delivery (< 1 second)
- Typing indicators
- Connection status display
- Automatic reconnection

### Queue Management
- FIFO order
- Position tracking
- Wait time display
- Multi-agent support

### Data Persistence
- All messages saved to PostgreSQL
- Chat history loads on refresh
- Customer profiles maintained
- Session tracking

### User Experience
- Clean, modern UI
- Responsive design
- Toast notifications
- Loading states
- Error handling

---

**Status**: Week 2 Complete ✅ | **Next**: Week 3-4 Features | **Version**: 1.0.0
