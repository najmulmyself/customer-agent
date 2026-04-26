# Quick Test Reference

## 🚀 Quick Start Commands

```bash
# Terminal 1 - Start Backend
cd backend && npm run dev

# Terminal 2 - Start Frontend  
cd frontend && npm run dev

# Terminal 3 - Redis (if not running)
redis-server

# PostgreSQL should already be running
```

## 🔗 URLs

- **Customer Portal**: http://192.168.0.246:3000/customer
- **Agent Login**: http://192.168.0.246:3000/agent/login
- **Backend API**: http://192.168.0.246:3001

## 🔑 Test Credentials

### Agent Codes
- `GK001` - Agent 1
- `GK002` - Agent 2  
- `GK003` - Agent 3

### Customer Login
- Name: Any name (e.g., "John Doe")
- Email: Any email (e.g., "john@example.com")
- Phone: Any phone (e.g., "01712345678")

## 📋 Test Scenarios

### Scenario 1: Basic Chat Flow
1. **Agent**: Login with `GK001`
2. **Customer**: Join queue with name and email
3. **Customer**: Wait on queue page
4. **Agent**: See customer in queue, click "Accept"
5. **Agent**: Gets redirected to chat page
6. **Customer**: Gets redirected to chat page
7. **Both**: Exchange messages in real-time
8. **Agent**: Click "End Chat" button
9. **Both**: Return to respective home pages

### Scenario 2: Multiple Customers
1. **Agent**: Login with `GK001`
2. **Customer 1**: Join queue
3. **Customer 2**: Join queue  
4. **Customer 3**: Join queue
5. **Agent**: See 3 customers with positions #1, #2, #3
6. **Agent**: Accept Customer 1
7. **Agent**: Chat and end session
8. **Agent**: Dashboard refreshes, showing Customer 2 and 3
9. **Agent**: Accept Customer 2
10. **Repeat**: Process all customers

### Scenario 3: Multiple Agents
1. **Agent 1**: Login with `GK001`
2. **Agent 2**: Login with `GK002` (new browser/incognito)
3. **Customer 1**: Join queue
4. **Customer 2**: Join queue
5. **Agent 1**: Accept Customer 1
6. **Agent 2**: Accept Customer 2
7. **Both agents**: Chat simultaneously with different customers

### Scenario 4: Message Persistence
1. **Customer & Agent**: Start a chat
2. **Both**: Exchange 5-6 messages
3. **Customer**: Refresh browser
4. **Agent**: Refresh browser
5. **Verify**: All messages still appear in chat history

## ✅ What to Verify

### Customer Side
- [ ] Login form works
- [ ] Queue page shows position and wait time
- [ ] Auto-redirects to chat when accepted
- [ ] Can send messages
- [ ] Receives agent messages in real-time
- [ ] Sees typing indicator when agent types
- [ ] Chat history loads after refresh
- [ ] Redirects to home when agent ends chat

### Agent Side
- [ ] Login with code works
- [ ] Dashboard shows waiting queue
- [ ] Can accept customers
- [ ] Redirects to chat page after accepting
- [ ] Can send messages
- [ ] Receives customer messages in real-time
- [ ] Sees typing indicator when customer types
- [ ] Can end chat session
- [ ] Dashboard updates after ending chat
- [ ] Can handle multiple customers (one at a time)

### Real-time Features
- [ ] Messages appear instantly (< 1 second)
- [ ] Typing indicators work
- [ ] Connection status shows correctly
- [ ] Queue updates in real-time
- [ ] Multiple agents can work simultaneously

### Data Persistence
- [ ] Messages saved to database
- [ ] Chat history loads on page refresh
- [ ] Customer info persists
- [ ] Session state maintained
- [ ] Queue order maintained

## 🐛 Common Issues & Solutions

### Messages not sending
- **Check**: Backend console for errors
- **Check**: Customer ID in sessionStorage
- **Fix**: Re-login as customer

### Agent not receiving messages
- **Check**: Socket.IO connection status
- **Check**: Agent is on correct chat page
- **Fix**: Refresh agent chat page

### Queue not updating
- **Check**: Redis is running
- **Check**: Backend logs for Redis errors
- **Fix**: Restart Redis server

### Database errors
- **Check**: PostgreSQL is running
- **Check**: Database exists: `goldkinen_chat_dev`
- **Fix**: Run database setup script

## 📊 Database Quick Checks

```sql
-- Check agents
SELECT * FROM agents;

-- Check customers
SELECT * FROM customers ORDER BY last_seen DESC LIMIT 10;

-- Check active sessions
SELECT * FROM chat_sessions WHERE status = 'active';

-- Check recent messages
SELECT 
  m.*,
  c.customer_name,
  a.agent_name
FROM messages m
LEFT JOIN chat_sessions cs ON m.session_id = cs.session_id
LEFT JOIN customers c ON cs.customer_id = c.id
LEFT JOIN agents a ON cs.agent_id = a.id
ORDER BY m.created_at DESC
LIMIT 20;

-- Check queue length
SELECT COUNT(*) FROM chat_sessions WHERE status = 'waiting';
```

## 🔧 Reset Test Data

```sql
-- Clear all messages
TRUNCATE messages;

-- Clear all sessions
TRUNCATE chat_sessions;

-- Clear all customers (keeps agents)
TRUNCATE customers CASCADE;

-- Or reset everything
TRUNCATE agents, customers, chat_sessions, messages CASCADE;
-- Then re-run: npm run setup:agents
```

## 📱 Browser DevTools Checks

### Console Logs to Watch
- `Connected to chat` - Socket connected
- `Received message:` - Message received
- `Agent/Customer connected:` - Backend socket log

### Network Tab
- Check WebSocket connection (wss://)
- Check API calls return 200 status
- Check message payload structure

### Application Tab
- SessionStorage should have:
  - `chatSessionId`
  - `customerName`
  - `customerId`
- LocalStorage should have (agent):
  - `agentToken`
  - `agentInfo`

## 🎯 Success Criteria

Week 2 is complete when:
- [x] All test scenarios pass
- [x] Messages persist across refreshes
- [x] Multiple agents can work simultaneously
- [x] Queue management works correctly
- [x] Real-time features work smoothly
- [x] No console errors during normal use
