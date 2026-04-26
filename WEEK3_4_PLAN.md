# Week 3-4 Implementation Plan

**Status:** Ready to Implement  
**Phase:** Phase 1 Completion  
**Duration:** 2 weeks

---

## 🎯 Week 3-4 Goals

Complete Phase 1 MVP with advanced features:
1. **Chat History & Persistence** - View past conversations
2. **Agent Analytics Dashboard** - Performance metrics & insights
3. **Enhanced Queue Management** - Better queue visibility & control
4. **File Attachments** - Share images & files in chat
5. **Customer Satisfaction** - Post-chat ratings & feedback

---

## 📋 Features Breakdown

### 1. Chat History & Persistence ✅

**Backend:**
- Get chat history for a session
- Get all customer's past chats
- Get agent's chat history
- Search chat messages

**Frontend:**
- Chat history sidebar for agents
- Customer's past conversations view
- Search functionality

### 2. Agent Analytics Dashboard 📊

**Metrics to Track:**
- Total chats handled (today, week, month)
- Average response time
- Average chat duration
- Customer satisfaction score
- Active/Idle time
- Messages sent count

**Frontend:**
- Analytics dashboard page
- Charts & graphs (Chart.js or Recharts)
- Real-time stats

### 3. Enhanced Queue Management 🔄

**Features:**
- Queue position display for customers
- Estimated wait time
- Agent can see full queue
- Transfer chat to another agent
- Queue priority system (optional)

### 4. File Attachments 📎

**Backend:**
- File upload endpoint
- AWS S3 or local storage
- File validation & security
- Support: images, PDFs, docs

**Frontend:**
- File upload UI in chat
- Image preview
- Download attachments

### 5. Customer Satisfaction Ratings ⭐

**Backend:**
- Rating submission endpoint
- Store ratings with sessions
- Calculate agent ratings

**Frontend:**
- Post-chat rating modal
- 5-star rating system
- Optional feedback text

---

## 🔧 Technical Implementation

### Database Changes

#### New Tables:
```sql
-- File attachments
CREATE TABLE attachments (
    id SERIAL PRIMARY KEY,
    message_id VARCHAR(100) REFERENCES messages(message_id),
    file_name VARCHAR(255),
    file_type VARCHAR(50),
    file_size INTEGER,
    file_url TEXT,
    uploaded_by VARCHAR(10),
    created_at TIMESTAMP DEFAULT NOW()
);

-- Customer ratings
CREATE TABLE ratings (
    id SERIAL PRIMARY KEY,
    session_id VARCHAR(100) REFERENCES chat_sessions(session_id),
    customer_id INTEGER REFERENCES customers(id),
    agent_id INTEGER REFERENCES agents(id),
    rating INTEGER CHECK (rating BETWEEN 1 AND 5),
    feedback TEXT,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Agent analytics (aggregated daily)
CREATE TABLE agent_analytics (
    id SERIAL PRIMARY KEY,
    agent_id INTEGER REFERENCES agents(id),
    date DATE NOT NULL,
    total_chats INTEGER DEFAULT 0,
    total_messages INTEGER DEFAULT 0,
    avg_response_time_seconds INTEGER,
    avg_chat_duration_seconds INTEGER,
    total_active_time_seconds INTEGER,
    avg_rating DECIMAL(3,2),
    created_at TIMESTAMP DEFAULT NOW(),
    UNIQUE(agent_id, date)
);
```

### API Endpoints

#### Chat History
- `GET /api/chat/history/:sessionId` - Get messages for a session
- `GET /api/chat/customer/:customerId/history` - Customer's all chats
- `GET /api/chat/agent/:agentId/history` - Agent's all chats
- `GET /api/chat/search?q=query` - Search messages

#### Analytics
- `GET /api/agent/:agentId/analytics?period=today|week|month` - Get analytics
- `GET /api/agent/:agentId/stats` - Real-time stats

#### File Upload
- `POST /api/chat/upload` - Upload file (multipart/form-data)
- `GET /api/chat/attachment/:id` - Get attachment

#### Ratings
- `POST /api/chat/rating` - Submit rating
- `GET /api/agent/:agentId/ratings` - Get agent ratings

#### Enhanced Queue
- `GET /api/queue/all` - Get full queue (admin/agent)
- `POST /api/chat/transfer` - Transfer chat to another agent

---

## 📦 New Dependencies

### Backend
```json
{
  "multer": "^1.4.5-lts.1",
  "aws-sdk": "^2.1500.0",
  "chart.js": "^4.4.0"
}
```

### Frontend
```json
{
  "recharts": "^2.10.0",
  "react-dropzone": "^14.2.0",
  "date-fns": "^3.0.0"
}
```

---

## 🗓️ Implementation Timeline

### Week 3 (Days 1-7)
- **Day 1-2:** Chat history backend + frontend
- **Day 3-4:** File attachments (backend + S3 setup)
- **Day 5-6:** File attachments frontend
- **Day 7:** Testing & bug fixes

### Week 4 (Days 8-14)
- **Day 8-9:** Agent analytics backend
- **Day 10-11:** Analytics dashboard frontend
- **Day 12:** Customer ratings system
- **Day 13:** Enhanced queue management
- **Day 14:** Integration testing & polish

---

## ✅ Definition of Done

- [ ] Chat history accessible to agents & customers
- [ ] Agent analytics dashboard with real data
- [ ] File attachments working (images + documents)
- [ ] Customer ratings collected after each chat
- [ ] Queue management enhanced with estimates
- [ ] All features tested end-to-end
- [ ] Documentation updated

---

## 🚀 Ready to Start?

Run: **"Start Week 3 implementation"**
