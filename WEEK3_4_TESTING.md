# Week 3-4 Quick Testing Guide

## 🔌 Backend Services Status
- ✅ Chat History Service
- ✅ Analytics Service
- ✅ File Upload Service
- ✅ Rating Service

---

## 🧪 Quick Test Commands

### Prerequisites
```bash
# Make sure backend is running
cd backend && npm run dev

# Database should be running (PostgreSQL + Redis)
```

### 1. Test Chat History

```bash
# After completing a chat session, get its history
curl http://192.168.0.246:3001/api/history/session/YOUR_SESSION_ID
```

### 2. Test Agent Analytics

```bash
# Replace AGENT_ID with actual agent ID (e.g., 1)
curl http://192.168.0.246:3001/api/analytics/agent/1/stats
curl http://192.168.0.246:3001/api/analytics/agent/1/analytics?period=today
```

### 3. Test File Upload

Create a test file first:
```bash
echo "Test file content" > test.txt
```

Upload it:
```bash
curl -X POST http://192.168.0.246:3001/api/files/upload \
  -F "file=@test.txt" \
  -F "sessionId=test-session-123" \
  -F "uploadedBy=customer" \
  -F "uploaderId=1" \
  -F "messageId=msg-123"
```

### 4. Test Rating Submission

```bash
curl -X POST http://192.168.0.246:3001/api/ratings/submit \
  -H "Content-Type: application/json" \
  -d '{
    "sessionId": "YOUR_COMPLETED_SESSION_ID",
    "customerId": 1,
    "rating": 5,
    "feedback": "Excellent service!"
  }'
```

### 5. Get Rating Stats

```bash
curl http://192.168.0.246:3001/api/ratings/agent/1/stats
```

---

## 📊 Expected Responses

### Chat History Response
```json
{
  "success": true,
  "messages": [
    {
      "id": 1,
      "message_id": "...",
      "session_id": "...",
      "sender_type": "customer",
      "message": "Hello",
      "created_at": "2026-04-26T...",
      "attachments": []
    }
  ]
}
```

### Analytics Response
```json
{
  "success": true,
  "stats": {
    "totalChats": 10,
    "totalMessages": 150,
    "avgResponseTimeSeconds": 30,
    "avgChatDurationSeconds": 300,
    "avgRating": 4.5,
    "activeSessions": 2,
    "completedToday": 5
  }
}
```

### File Upload Response
```json
{
  "success": true,
  "attachment": {
    "id": 1,
    "fileName": "test.txt",
    "fileType": "text/plain",
    "fileSize": 17,
    "fileUrl": "/uploads/test_1234567890_abc123.txt"
  },
  "fileUrl": "/uploads/test_1234567890_abc123.txt"
}
```

### Rating Response
```json
{
  "success": true,
  "rating": {
    "id": 1,
    "sessionId": "...",
    "customerId": 1,
    "agentId": 1,
    "rating": 5,
    "feedback": "Excellent service!",
    "createdAt": "2026-04-26T..."
  }
}
```

---

## 🐛 Common Issues

### 1. "Session not found"
- Make sure you're using a valid session ID from an actual chat
- Check database: `SELECT * FROM chat_sessions;`

### 2. "Cannot rate incomplete session"
- Session must have status = 'completed'
- End the chat session first

### 3. "File upload failed"
- Check file size (max 10MB)
- Check file type (only allowed types)
- Verify uploads directory exists

### 4. Database errors
- Ensure PostgreSQL is running
- Check database connection in .env
- Run migrations: `psql -U postgres -d goldkinen_chat_dev -f database/week3_4_schema.sql`

---

## 🔍 Database Queries for Manual Testing

```sql
-- Check sessions
SELECT * FROM chat_sessions ORDER BY created_at DESC LIMIT 5;

-- Check messages
SELECT * FROM messages WHERE session_id = 'YOUR_SESSION_ID';

-- Check ratings
SELECT * FROM ratings ORDER BY created_at DESC;

-- Check attachments
SELECT * FROM attachments ORDER BY created_at DESC;

-- Check analytics
SELECT * FROM agent_analytics;

-- Get agent stats manually
SELECT 
  a.id, a.name,
  COUNT(DISTINCT cs.session_id) as total_chats,
  AVG(r.rating) as avg_rating
FROM agents a
LEFT JOIN chat_sessions cs ON cs.agent_id = a.id
LEFT JOIN ratings r ON r.agent_id = a.id
WHERE cs.status = 'completed'
GROUP BY a.id, a.name;
```

---

## ✅ Testing Checklist

- [ ] Chat history retrieval works
- [ ] Customer can see their past chats
- [ ] Agent can see their past chats
- [ ] Search finds messages correctly
- [ ] Analytics show correct numbers
- [ ] File upload accepts valid files
- [ ] File upload rejects invalid files
- [ ] Uploaded files are accessible
- [ ] Rating submission works
- [ ] Rating stats calculate correctly
- [ ] Analytics update after rating submission

---

## 🎯 Integration Test Flow

1. **Agent logs in** → Check analytics (should show baseline)
2. **Customer joins queue** → Agent accepts
3. **Exchange messages** → Upload a file during chat
4. **Agent ends session** → Session marked as completed
5. **Customer rates the chat** → Submit 5-star rating
6. **Check chat history** → All messages + attachment visible
7. **Check analytics** → Stats updated with new session
8. **Check ratings** → New rating appears

---

## 📝 Notes

- All timestamps are in UTC
- File URLs are relative to backend server
- Analytics are calculated on-demand (real-time)
- Daily analytics can be pre-calculated for performance
- Search is case-insensitive (ILIKE in PostgreSQL)

---

**Status:** Ready for testing! 🚀
