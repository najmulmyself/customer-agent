# 🧪 Week 2 Testing Guide

**Complete testing instructions for all implemented features**

---

## 🎯 What Can Be Tested Now?

### ✅ Backend (Fully Functional)
- Agent authentication
- Customer queue management
- Chat session lifecycle
- Real-time messaging
- WebSocket events
- Database operations

### ⚠️ Frontend (Partial - Week 1 UI Only)
- Agent login page
- Customer join page
- Agent dashboard (basic)
- Queue display
- *Chat UI pending (Week 3)*

---

## 📋 Pre-Testing Checklist

### 1. Start PostgreSQL
```bash
# Check if running
psql -U postgres -c "SELECT version();"

# If not running, start it
# macOS: brew services start postgresql
# Linux: sudo systemctl start postgresql
# Windows: Start PostgreSQL service
```

### 2. Seed Database
```bash
cd backend
npm run seed
```

**Expected Output:**
```
🌱 Starting database seeding...
✅ Database seeded successfully!

Test Agent Codes:
  - AGENT001 (Agent One)
  - AGENT002 (Agent Two)
  - AGENT003 (Agent Three)
```

### 3. Start Backend
```bash
cd backend
npm run dev
```

**Expected Output:**
```
✅ Database connected
✅ Redis connected (or fallback enabled)
✅ Socket.IO configured
🚀 Server running on port 3001
```

### 4. Start Frontend
```bash
cd frontend
npm run dev
```

**Expected Output:**
```
✓ Ready in 2s
○ Local: http://localhost:3000
```

---

## 🔍 TESTING SCENARIOS

---

## 1️⃣ Agent Authentication (API)

### Test 1.1: Agent Login (Success)
```bash
curl -X POST http://localhost:3001/api/agent/login \
  -H "Content-Type: application/json" \
  -d '{
    "agentCode": "AGENT001"
  }'
```

**Expected Response (200):**
```json
{
  "success": true,
  "message": "Agent logged in successfully",
  "data": {
    "agent": {
      "id": 1,
      "agent_code": "AGENT001",
      "agent_name": "Agent One",
      "email": "agent1@goldkinen.com",
      "phone": "+8801711111111",
      "status": "online"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

**Save the token for next tests!**

### Test 1.2: Agent Login (Invalid Code)
```bash
curl -X POST http://localhost:3001/api/agent/login \
  -H "Content-Type: application/json" \
  -d '{
    "agentCode": "INVALID"
  }'
```

**Expected Response (401):**
```json
{
  "success": false,
  "message": "Invalid agent code"
}
```

### Test 1.3: Get Agent Dashboard
```bash
# Replace YOUR_TOKEN with the token from Test 1.1
curl -X GET http://localhost:3001/api/agent/dashboard \
  -H "Authorization: Bearer YOUR_TOKEN"
```

**Expected Response (200):**
```json
{
  "success": true,
  "data": {
    "agent": {
      "id": 1,
      "agent_code": "AGENT001",
      "agent_name": "Agent One",
      "status": "online",
      "current_chat_session": null
    },
    "stats": {
      "total_chats": 3,
      "active_chats": 0
    },
    "waitingCustomers": []
  }
}
```

### Test 1.4: Agent Logout
```bash
curl -X POST http://localhost:3001/api/agent/logout \
  -H "Authorization: Bearer YOUR_TOKEN"
```

**Expected Response (200):**
```json
{
  "success": true,
  "message": "Agent logged out successfully"
}
```

---

## 2️⃣ Customer Queue Management (API)

### Test 2.1: Customer Join Queue
```bash
curl -X POST http://localhost:3001/api/customer/join \
  -H "Content-Type: application/json" \
  -d '{
    "customerName": "Test Customer",
    "customerIdentifier": "test@example.com",
    "contactType": "email"
  }'
```

**Expected Response (201):**
```json
{
  "success": true,
  "message": "Customer added to queue successfully",
  "data": {
    "sessionId": "cust-1714131000000-abc123",
    "queuePosition": 1,
    "estimatedWaitTime": 0
  }
}
```

**Save the sessionId for next tests!**

### Test 2.2: Check Queue Status
```bash
# Replace SESSION_ID with the sessionId from Test 2.1
curl -X GET http://localhost:3001/api/customer/queue-status/SESSION_ID
```

**Expected Response (200):**
```json
{
  "success": true,
  "data": {
    "sessionId": "cust-1714131000000-abc123",
    "queuePosition": 1,
    "status": "waiting",
    "estimatedWaitTime": 0
  }
}
```

---

## 3️⃣ Agent Accept Customer (API)

### Test 3.1: Agent Accepts Customer
```bash
# You need:
# - Agent token from Test 1.1
# - Customer sessionId from Test 2.1

curl -X POST http://localhost:3001/api/agent/accept-customer \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "sessionId": "SESSION_ID"
  }'
```

**Expected Response (200):**
```json
{
  "success": true,
  "message": "Customer accepted successfully",
  "data": {
    "sessionId": "cust-1714131000000-abc123",
    "customer": {
      "id": 6,
      "customer_name": "Test Customer",
      "customer_identifier": "test@example.com",
      "contact_type": "email"
    }
  }
}
```

**Now the chat session is active!**

---

## 4️⃣ Chat Operations (API)

### Test 4.1: Get Chat History
```bash
curl -X GET http://localhost:3001/api/chat/history/SESSION_ID \
  -H "Authorization: Bearer YOUR_TOKEN"
```

**Expected Response (200):**
```json
{
  "success": true,
  "data": {
    "messages": [],
    "total": 0,
    "page": 1,
    "limit": 50
  }
}
```

### Test 4.2: Get Session Details
```bash
curl -X GET http://localhost:3001/api/chat/session/SESSION_ID
```

**Expected Response (200):**
```json
{
  "success": true,
  "data": {
    "session_id": "cust-1714131000000-abc123",
    "status": "active",
    "customer_name": "Test Customer",
    "agent_name": "Agent One",
    "started_at": "2026-04-26T09:30:00.000Z",
    "ended_at": null
  }
}
```

### Test 4.3: Get Active Chats (Agent)
```bash
curl -X GET http://localhost:3001/api/chat/active \
  -H "Authorization: Bearer YOUR_TOKEN"
```

**Expected Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "session_id": "cust-1714131000000-abc123",
      "customer_name": "Test Customer",
      "started_at": "2026-04-26T09:30:00.000Z",
      "unread_count": 0
    }
  ]
}
```

### Test 4.4: End Chat Session
```bash
curl -X POST http://localhost:3001/api/chat/end \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "sessionId": "SESSION_ID",
    "endedBy": "agent"
  }'
```

**Expected Response (200):**
```json
{
  "success": true,
  "message": "Chat session ended successfully"
}
```

---

## 5️⃣ WebSocket Testing (Real-time)

### Option A: Using Postman/Thunder Client

1. **Create new WebSocket request**
   - URL: `ws://localhost:3001`
   - Protocol: `socket.io`

2. **For Agent Connection:**
   ```json
   {
     "auth": {
       "token": "YOUR_JWT_TOKEN",
       "userType": "agent"
     }
   }
   ```

3. **For Customer Connection:**
   ```json
   {
     "auth": {
       "sessionId": "YOUR_SESSION_ID",
       "userType": "customer"
     }
   }
   ```

4. **Send Message:**
   ```json
   {
     "event": "message:send",
     "data": {
       "sessionId": "cust-1714131000000-abc123",
       "message": "Hello!",
       "senderType": "customer",
       "senderId": "6"
     }
   }
   ```

### Option B: Using Browser Console

Open browser console and paste:

```javascript
// Install socket.io-client in your HTML or use CDN
// <script src="https://cdn.socket.io/4.5.4/socket.io.min.js"></script>

// Agent Connection
const socket = io('http://localhost:3001', {
  auth: {
    token: 'YOUR_JWT_TOKEN',
    userType: 'agent'
  }
});

// Listen for connection
socket.on('connected', (data) => {
  console.log('Connected:', data);
});

// Listen for new messages
socket.on('message:new', (message) => {
  console.log('New message:', message);
});

// Send a message
socket.emit('message:send', {
  sessionId: 'cust-1714131000000-abc123',
  message: 'Hello from agent!',
  senderType: 'agent',
  senderId: '1'
});

// Start typing
socket.emit('typing:start', {
  sessionId: 'cust-1714131000000-abc123',
  senderType: 'agent'
});

// Stop typing
socket.emit('typing:stop', {
  sessionId: 'cust-1714131000000-abc123',
  senderType: 'agent'
});

// Request queue update
socket.emit('queue:update');

// Listen for queue updates
socket.on('queue:updated', (data) => {
  console.log('Queue updated:', data);
});

// End chat
socket.emit('chat:end', {
  sessionId: 'cust-1714131000000-abc123',
  endedBy: 'agent'
});
```

---

## 6️⃣ Frontend Testing (Browser)

### Test 6.1: Agent Login Page
1. Open: http://localhost:3000/agent/login
2. Enter: `AGENT001`
3. Click: "Login"
4. **Expected:** Redirect to `/agent/dashboard`

### Test 6.2: Agent Dashboard
1. Should see:
   - Agent name: "Agent One"
   - Status: "Online"
   - Waiting customers list (if any)
   - "Accept" buttons for each customer

### Test 6.3: Customer Join Page
1. Open: http://localhost:3000/customer
2. Fill form:
   - Name: "Test User"
   - Email or Phone: "test@test.com"
   - Select type: "Email"
3. Click: "Join Queue"
4. **Expected:** See queue position and waiting message

### Test 6.4: Accept Customer (Frontend)
1. As Agent (logged in dashboard)
2. See waiting customer
3. Click "Accept" button
4. **Expected:** Customer should be removed from queue
5. **Backend:** Chat session should start

---

## 7️⃣ Database Verification

### Check Agents
```sql
psql -U postgres -d goldkinen_chat

SELECT * FROM agents;
```

**Expected:** 3 agents (AGENT001, AGENT002, AGENT003)

### Check Customers
```sql
SELECT * FROM customers ORDER BY created_at DESC LIMIT 5;
```

**Expected:** Test customers from seed + any new ones you created

### Check Active Chat Sessions
```sql
SELECT 
  cs.session_id,
  cs.status,
  c.customer_name,
  a.agent_name,
  cs.started_at
FROM chat_sessions cs
LEFT JOIN customers c ON cs.customer_id = c.id
LEFT JOIN agents a ON cs.agent_id = a.id
WHERE cs.status = 'active';
```

### Check Messages
```sql
SELECT 
  m.message_text,
  m.sender_type,
  m.created_at,
  cs.session_id
FROM messages m
JOIN chat_sessions cs ON m.session_id = cs.session_id
ORDER BY m.created_at DESC
LIMIT 10;
```

---

## 8️⃣ Complete End-to-End Test

### Scenario: Full Chat Workflow

1. **Seed Database**
   ```bash
   npm run seed
   ```

2. **Start Services**
   ```bash
   # Terminal 1: Backend
   cd backend && npm run dev
   
   # Terminal 2: Frontend
   cd frontend && npm run dev
   ```

3. **Agent Login (API)**
   ```bash
   curl -X POST http://localhost:3001/api/agent/login \
     -H "Content-Type: application/json" \
     -d '{"agentCode":"AGENT001"}'
   ```
   Save token!

4. **Customer Join (API)**
   ```bash
   curl -X POST http://localhost:3001/api/customer/join \
     -H "Content-Type: application/json" \
     -d '{
       "customerName":"E2E Test Customer",
       "customerIdentifier":"e2e@test.com",
       "contactType":"email"
     }'
   ```
   Save sessionId!

5. **Check Agent Dashboard (API)**
   ```bash
   curl -X GET http://localhost:3001/api/agent/dashboard \
     -H "Authorization: Bearer YOUR_TOKEN"
   ```
   Should show waiting customer!

6. **Agent Accepts Customer (API)**
   ```bash
   curl -X POST http://localhost:3001/api/agent/accept-customer \
     -H "Authorization: Bearer YOUR_TOKEN" \
     -H "Content-Type: application/json" \
     -d '{"sessionId":"YOUR_SESSION_ID"}'
   ```

7. **Connect WebSocket (Both)**
   - Agent connects with token
   - Customer connects with sessionId

8. **Send Messages (WebSocket)**
   ```javascript
   // Customer sends
   socket.emit('message:send', {
     sessionId: 'SESSION_ID',
     message: 'I need help',
     senderType: 'customer',
     senderId: 'CUSTOMER_ID'
   });
   
   // Agent sends
   agentSocket.emit('message:send', {
     sessionId: 'SESSION_ID',
     message: 'How can I help?',
     senderType: 'agent',
     senderId: 'AGENT_ID'
   });
   ```

9. **Get Chat History (API)**
   ```bash
   curl -X GET http://localhost:3001/api/chat/history/SESSION_ID
   ```
   Should show messages!

10. **End Chat (API)**
    ```bash
    curl -X POST http://localhost:3001/api/chat/end \
      -H "Authorization: Bearer YOUR_TOKEN" \
      -H "Content-Type: application/json" \
      -d '{"sessionId":"SESSION_ID","endedBy":"agent"}'
    ```

11. **Verify in Database**
    ```sql
    SELECT * FROM chat_sessions 
    WHERE session_id = 'SESSION_ID';
    ```
    Status should be 'ended'!

---

## 🎯 Expected Test Results Summary

| Feature | Status | Test Method |
|---------|--------|-------------|
| Agent Login | ✅ Working | API + Frontend |
| Customer Join | ✅ Working | API + Frontend |
| Queue Management | ✅ Working | API |
| Accept Customer | ✅ Working | API + Frontend |
| Start Chat Session | ✅ Working | API |
| WebSocket Connection | ✅ Working | Socket client |
| Send Messages | ✅ Working | WebSocket |
| Typing Indicators | ✅ Working | WebSocket |
| Chat History | ✅ Working | API |
| End Chat | ✅ Working | API |
| Queue Updates | ✅ Working | WebSocket |
| Database Persistence | ✅ Working | SQL queries |

---

## 🐛 Troubleshooting

### Issue: "Database connection error"
**Fix:** Ensure PostgreSQL is running and database exists
```bash
psql -U postgres -c "CREATE DATABASE goldkinen_chat;"
psql -U postgres -d goldkinen_chat -f backend/schema.sql
npm run seed
```

### Issue: "Redis connection error"
**Note:** This is OK! The system falls back to in-memory storage.
To fix permanently: Install and start Redis

### Issue: "Invalid agent code"
**Fix:** Make sure you ran the seed script
```bash
cd backend && npm run seed
```

### Issue: WebSocket not connecting
**Check:**
1. Backend is running on port 3001
2. No CORS issues (check browser console)
3. Correct auth format (token for agent, sessionId for customer)

### Issue: "Cannot find module"
**Fix:** Install dependencies
```bash
cd backend && npm install
cd ../frontend && npm install
```

---

## 📊 Performance Testing

### Load Test (Optional)
```bash
# Install artillery
npm install -g artillery

# Create test.yml
cat > test.yml << 'EOF'
config:
  target: 'http://localhost:3001'
  phases:
    - duration: 60
      arrivalRate: 10
scenarios:
  - flow:
    - post:
        url: '/api/customer/join'
        json:
          customerName: 'Load Test User'
          customerIdentifier: 'load{{ $randomNumber() }}@test.com'
          contactType: 'email'
EOF

# Run test
artillery run test.yml
```

---

## ✅ Week 2 Testing Checklist

- [ ] Backend starts without errors
- [ ] Database seeding works
- [ ] Agent login (valid code)
- [ ] Agent login (invalid code)
- [ ] Agent dashboard loads
- [ ] Customer join queue
- [ ] Queue status check
- [ ] Agent accepts customer
- [ ] Chat session starts
- [ ] Get chat history
- [ ] Get session details
- [ ] End chat session
- [ ] WebSocket agent connection
- [ ] WebSocket customer connection
- [ ] WebSocket send message
- [ ] WebSocket typing indicators
- [ ] WebSocket queue updates
- [ ] Frontend agent login
- [ ] Frontend customer join
- [ ] Frontend dashboard display
- [ ] Database persistence verified

---

## 🎉 All Tests Passing?

**Congratulations! Week 2 is fully functional!**

Ready for Week 3: Frontend Chat UI! 🚀

---

## 📝 Notes

- All timestamps are in UTC
- SessionIds are unique and auto-generated
- Messages are persisted immediately
- Queue is in-memory (Redis optional)
- WebSocket requires authentication
- JWT tokens expire (check .env)
- Database uses PostgreSQL 14+

---

**Happy Testing! 🧪**
