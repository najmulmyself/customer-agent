# Gold Kinen Customer Support Chat System - Requirements Document

**Project Name:** Gold Kinen Live Chat Support System  
**Version:** 1.0  
**Last Updated:** April 26, 2026  
**Status:** Requirements & Planning Phase

---

## 📋 Document Purpose

This document outlines the **functional and business requirements** for the Gold Kinen Customer Support Chat System. It describes **WHAT** the system should do, not HOW it will be built.

This document is **non-technical** and can be reviewed, validated, and modified by any stakeholder without technical knowledge.

---

## 🎯 Project Overview

### Business Goal
Create a **real-time chat system** where Gold Kinen customers can connect with human support agents to get help with their inquiries about gold buying, selling, orders, and account issues.

### Key Principle
This is a **human-to-human** chat system. Real customer support agents will provide assistance to real customers through a chat interface. **No AI bots or automation** in the initial version.

---

## 👥 User Roles

### 1. **Customer** (End User)
- Person who wants support from Gold Kinen
- Can access chat through a web link
- Waits for an agent to become available
- Chats with one agent at a time
- Can end chat session when done

### 2. **Agent** (Support Staff)
- Gold Kinen employee providing customer support
- Logs into the system using a secret access code
- Can handle one customer at a time
- Can approve/accept waiting customers
- Can end chat sessions
- Can see conversation history

### 3. **System Administrator** (Future)
- Can view all chats and agents
- Can generate reports
- Can manage agent access codes
- *(Not included in MVP)*

---

## 🔑 Core Features & Requirements

### Feature 1: Agent Authentication & Login

**As an Agent, I need to:**
- Access the agent dashboard by visiting a specific URL/path
- Enter a secret access code to login
- See a confirmation when login is successful
- Be shown as "Online" and ready to accept customers
- Be able to logout when my shift ends

**Business Rules:**
- Each agent has a unique secret code
- Codes are pre-generated (not self-registration)
- Only valid codes can login
- Same code cannot login from multiple places at the same time
- Agent stays logged in until they manually logout or close browser

**Acceptance Criteria:**
- ✅ Agent can enter code and login successfully
- ✅ Invalid code shows error message
- ✅ Agent sees their name/ID after login
- ✅ Agent can logout anytime

---

### Feature 2: Agent Dashboard

**As an Agent, I need to:**
- See how many customers are waiting in queue
- See which customers I can accept
- View my current chat session (if any)
- See my status (Available, Busy, Offline)
- Know when a new customer joins the queue

**What Agent Sees:**
```
┌─────────────────────────────────────┐
│   Agent Dashboard - John (Agent 1) │
├─────────────────────────────────────┤
│ Status: 🟢 Available                │
│ Current Chat: None                  │
│                                     │
│ Waiting Customers (2):              │
│ ┌─────────────────────────────────┐ │
│ │ Customer #1234                  │ │
│ │ Waiting: 2 minutes              │ │
│ │ [Accept Chat]                   │ │
│ └─────────────────────────────────┘ │
│ ┌─────────────────────────────────┐ │
│ │ Customer #1235                  │ │
│ │ Waiting: 30 seconds             │ │
│ │ [Accept Chat]                   │ │
│ └─────────────────────────────────┘ │
└─────────────────────────────────────┘
```

**Business Rules:**
- Only show "Accept" button when agent is not busy
- Show customer wait time in real-time
- Notify agent when new customer arrives (visual + sound)
- Agent can only handle ONE customer at a time

**Acceptance Criteria:**
- ✅ Agent sees waiting customers list
- ✅ Wait time updates every second
- ✅ Agent gets notification for new customers
- ✅ Cannot accept multiple customers simultaneously

---

### Feature 3: Customer Access

**As a Customer, I need to:**
- Visit a specific chat URL (e.g., goldkinen.com/support-chat)
- Enter my name or phone number to start
- Join a queue if all agents are busy
- Get connected when an agent is available
- Chat with the agent in real-time
- End the chat when my issue is resolved

**Customer Journey:**
```
Step 1: Customer visits chat URL
   ↓
Step 2: Enter name/phone (identification)
   ↓
Step 3: Wait for agent (if all busy)
   ↓
Step 4: Agent accepts → Chat starts
   ↓
Step 5: Conversation happens
   ↓
Step 6: Issue resolved → End chat
```

**Business Rules:**
- Customer must provide name or phone to start
- Customer sees their queue position (e.g., "You are 3rd in line")
- Customer sees estimated wait time
- Customer can leave queue anytime
- Customer gets notified when agent accepts them

**Acceptance Criteria:**
- ✅ Customer can enter name/phone to join
- ✅ Customer sees wait position if agents busy
- ✅ Customer gets connected when agent accepts
- ✅ Customer can cancel and leave queue

---

### Feature 4: Queue Management System

**How Queue Works:**
- When a customer requests chat, they enter a queue
- Queue is **First-In-First-Out (FIFO)**
- Customer who waited longest gets served first
- Queue is shared among all available agents
- Any free agent can accept any waiting customer

**Queue Scenarios:**

**Scenario 1: All Agents Available**
- Customer enters → Immediately shown to ALL agents
- First agent to click "Accept" gets the customer
- Customer removed from other agents' views

**Scenario 2: All Agents Busy**
- Customer enters → Added to waiting queue
- Customer sees: "All agents are busy. You are #2 in queue"
- When any agent finishes → Customer moves up in queue
- When agent becomes free → Top customer shown to that agent

**Scenario 3: Multiple Customers Waiting**
```
Queue:
1. Customer A (waiting 5 mins)
2. Customer B (waiting 3 mins)
3. Customer C (waiting 1 min)

Agent 1: Busy
Agent 2: Busy
Agent 3: Busy

→ Agent 2 finishes their chat
→ Customer A (longest waiting) is shown to Agent 2
→ Agent 2 accepts
→ Customer B moves to position #1
→ Customer C moves to position #2
```

**Business Rules:**
- Maximum queue size: 50 customers (configurable)
- Customer auto-removed after 10 minutes of no response
- Queue position updates in real-time for customers
- Agents see customers in order of wait time

**Acceptance Criteria:**
- ✅ Customers served in order (FIFO)
- ✅ Queue updates when agent accepts someone
- ✅ Multiple agents can see same queue
- ✅ No customer is shown to multiple agents simultaneously
- ✅ Customer sees their current position

---

### Feature 5: Real-Time Chat Interface

**For Agent:**
- See customer name/phone at top
- See chat history (all messages)
- Type and send messages
- See when customer is typing ("Customer is typing...")
- See message delivery status (sent, delivered, read)
- End conversation button
- Chat timestamp for each message

**For Customer:**
- See agent name at top
- See chat history (all messages)
- Type and send messages
- See when agent is typing ("Agent is typing...")
- End conversation button
- Chat timestamp for each message

**Message Features:**
- Text messages (required)
- Emoji support (optional)
- File/image sharing (future)
- Message character limit: 5000 characters

**Business Rules:**
- Messages appear instantly (< 2 seconds delay)
- Messages are persistent (saved in system)
- Both parties can see full conversation
- Typing indicator shows for 5 seconds after last keystroke
- Messages cannot be edited after sending
- Messages cannot be deleted

**Acceptance Criteria:**
- ✅ Messages appear in real-time for both parties
- ✅ Typing indicator works correctly
- ✅ Messages are saved and persist on page refresh
- ✅ Timestamps show for each message
- ✅ Both can see full conversation history

---

### Feature 6: Chat Session Management

**Starting a Chat:**
1. Agent sees waiting customer in queue
2. Agent clicks "Accept Chat"
3. System assigns customer to agent
4. Both see chat interface
5. Chat session begins

**During Chat:**
- Agent status changes to "Busy"
- Customer cannot be assigned to another agent
- Other agents cannot see this customer
- Agent cannot accept new customers until done
- Connection stays active even if page refreshes

**Ending a Chat:**
- Either party can click "End Chat"
- System asks for confirmation
- Upon confirmation, chat session closes
- Agent status changes to "Available"
- Agent can now accept new customers
- Chat history is saved permanently

**Business Rules:**
- One agent → One customer at a time
- Chat session has unique ID
- Maximum chat duration: 2 hours (auto-ends with warning)
- Idle timeout: 15 minutes of no messages → Warning shown
- After 20 minutes idle → Chat auto-ends
- Customer can rejoin queue after chat ends

**Acceptance Criteria:**
- ✅ Agent can accept customer and start chat
- ✅ Only one active session per agent
- ✅ Either party can end chat
- ✅ Chat history saved after ending
- ✅ Agent becomes available after ending
- ✅ Idle timeout warnings work correctly

---

### Feature 7: Multiple Agent Support

**System Must Support:**
- Minimum 3 agents online simultaneously
- Maximum 10 agents online simultaneously (scalable)
- Each agent operates independently
- Agents share the same customer queue
- No conflicts when multiple agents are active

**Agent Coordination:**
```
Example with 3 agents:

Time 10:00:
- Agent 1: Available
- Agent 2: Available  
- Agent 3: Busy (chatting with Customer A)

Customer B joins → Shown to Agent 1 and Agent 2
Agent 1 clicks "Accept" first → Agent 1 gets Customer B
Agent 2 sees "Customer B has been taken by another agent"

Time 10:05:
- Agent 1: Busy (with Customer B)
- Agent 2: Available
- Agent 3: Busy (with Customer A)

Customer C joins → Shown only to Agent 2
Agent 2 accepts → Chats with Customer C

Time 10:10:
- Agent 1: Busy
- Agent 2: Busy
- Agent 3: Busy

Customer D joins → Added to queue, shown to NO agents yet

Time 10:12:
- Agent 3 finishes → Becomes Available
- Customer D automatically shown to Agent 3
```

**Business Rules:**
- Each agent has separate login session
- Agents cannot see each other's active chats
- Agents can see total number of agents online
- When agent logs out, their customer (if any) goes back to queue
- System prevents race conditions (two agents accepting same customer)

**Acceptance Criteria:**
- ✅ 3+ agents can login simultaneously
- ✅ Each agent has independent session
- ✅ Queue is shared properly among agents
- ✅ No customer assigned to multiple agents
- ✅ System handles concurrent actions correctly

---

### Feature 8: Customer Identification

**What System Collects:**
- Customer name (optional)
- Customer phone number (required) OR Email (required)
- Join timestamp
- Chat history

**Customer Info Display:**
- Agent sees customer identifier at all times
- Agent sees join time
- Agent sees if customer is returning (had previous chats)

**Privacy & Data:**
- Customer data is stored securely
- Customers identified by phone/email (not by login)
- Same customer using same phone/email can see past chats
- No customer registration or account creation needed

**Business Rules:**
- Phone number OR email is mandatory
- Phone number format: Bangladesh (+880) or any international
- Email format validation required
- Customer can use fake name, but phone/email must be unique
- System tracks conversations by phone/email

**Acceptance Criteria:**
- ✅ Customer must provide phone or email to start
- ✅ Phone/email format is validated
- ✅ Agent sees customer identifier clearly
- ✅ Returning customers can be identified

---

### Feature 9: Notifications & Alerts

**Agent Notifications:**
- 🔔 New customer joined queue (sound + visual)
- 💬 New message received during active chat (sound + visual)
- ⚠️ Chat has been idle for 10+ minutes
- ⏰ Customer waiting more than 5 minutes
- 🚪 Customer left the queue

**Customer Notifications:**
- ✅ Agent accepted your chat (visual)
- 💬 New message from agent (visual only)
- ⏰ Estimated wait time updated
- 👋 Agent ended the chat

**Notification Settings:**
- Agents can mute/unmute notification sounds
- Visual notifications always show
- Browser notifications (if customer/agent allows)
- On-screen pop-up messages

**Business Rules:**
- Notifications don't block the interface
- Notification history is NOT saved
- Notifications appear only when browser tab is active
- Sound plays at moderate volume (not loud)

**Acceptance Criteria:**
- ✅ Agents get notified when customer joins
- ✅ Sound and visual alerts work
- ✅ Notifications don't interfere with typing
- ✅ Agents can mute sounds

---

### Feature 10: Chat History & Record Keeping

**What is Saved:**
- Every message sent and received
- Timestamp of each message
- Who sent the message (agent or customer)
- Chat start time and end time
- Customer identifier (phone/email)
- Agent identifier
- Chat duration
- Session ID (unique per chat)

**Who Can Access History:**
- Agent: Can see history of their current chat only
- Customer: Can see history of their current chat only
- Admin (future): Can see all chat histories

**History Features:**
- Past chats are searchable (future)
- Export chat as PDF/text (future)
- Chat history retained for 1 year minimum
- Deleted history is not recoverable

**Business Rules:**
- History is stored immediately after each message
- No limit on message count per chat
- History survives page refresh
- History is private (GDPR compliant)
- Customers cannot access other customers' chats

**Acceptance Criteria:**
- ✅ All messages are saved permanently
- ✅ Chat history persists on refresh
- ✅ Timestamps are accurate
- ✅ History is accessible to authorized users only

---

## 🚫 What is NOT Included (Out of Scope for MVP)

### Not in Initial Version:
- ❌ AI chatbot or automated responses
- ❌ Canned responses or quick replies
- ❌ File/image sharing
- ❌ Video or voice calling
- ❌ Screen sharing
- ❌ Customer ratings or feedback forms
- ❌ Agent performance metrics/dashboard
- ❌ Admin panel for monitoring
- ❌ Integration with Gold Kinen's main system
- ❌ SMS or email notifications
- ❌ Multi-language support (only English/Bengali text)
- ❌ Mobile native apps (web-based only)
- ❌ Chat transfer between agents
- ❌ Group chats
- ❌ Payment processing in chat

### Future Enhancements (Phase 2):
- Agent analytics and reporting
- Customer satisfaction surveys
- Integration with CRM
- Automated greeting messages
- Agent assignment rules (skill-based routing)
- Supervisor monitoring
- Chat transcripts via email

---

## 📱 User Interface Requirements

### Customer Chat Interface Must Have:
- **Clean, simple design** - Easy to understand
- **Mobile responsive** - Works on all phone sizes
- **Large text input box** - Easy to type messages
- **Clear "Send" button** - Obvious action button
- **Agent name display** - Customer knows who they're talking to
- **Connection status** - Shows if chat is active or disconnected
- **Minimal branding** - Gold Kinen logo at top
- **Light/neutral colors** - Professional appearance

### Agent Dashboard Must Have:
- **Queue list view** - See all waiting customers
- **Clear action buttons** - Accept, End Chat
- **Chat area** - Focused conversation view
- **Status indicator** - Show agent availability
- **Customer info panel** - Name, phone, wait time
- **Notification badge** - Show unread messages count
- **Professional design** - Suitable for daily use

### General UI Principles:
- Fast loading (< 3 seconds)
- No unnecessary animations
- Accessibility compliant (readable fonts, contrast)
- Works on modern browsers (Chrome, Firefox, Safari, Edge)
- Keyboard shortcuts for common actions (future)

---

## ⚡ Performance Requirements

### Speed & Responsiveness:
- **Message delivery:** < 2 seconds
- **Page load time:** < 3 seconds
- **Typing indicator delay:** < 500ms
- **Queue position update:** Real-time (< 1 second)
- **Agent accepts customer:** < 1 second transition

### Capacity:
- **Concurrent customers in queue:** Up to 50
- **Concurrent active chats:** Up to 10
- **Maximum agents online:** 10
- **Messages per chat:** Unlimited
- **Chat duration:** Up to 2 hours

### Reliability:
- **System uptime:** 99% (maximum 7 hours downtime per month)
- **Message delivery success:** 99.9%
- **Data loss tolerance:** Zero (all messages must be saved)
- **Connection recovery:** Automatic reconnection if network drops

---

## 🔒 Security & Privacy Requirements

### Authentication:
- Agent access codes must be secure (minimum 8 characters)
- Codes should be rotated every 3 months
- Failed login attempts limited to 5 tries
- Account locked for 30 minutes after 5 failed attempts

### Data Protection:
- All messages encrypted in transit (HTTPS)
- Customer phone/email stored securely
- No sensitive information (passwords, card numbers) in chat
- Chat data not shared with third parties
- Comply with Bangladesh data protection laws

### Privacy:
- Customer can request chat history deletion
- Agents cannot export customer data without permission
- No recording without customer knowledge
- Clear privacy policy shown to customers

### Session Security:
- Agent session expires after 8 hours
- Customer session expires after chat ends
- Logout clears all session data
- No auto-save of login credentials

---

## 📊 Success Metrics

### How We Measure Success:

**Customer Experience:**
- Average wait time: < 3 minutes
- Chat resolution rate: > 80%
- Customer abandonment rate: < 20%
- Repeat customer rate: Track returning customers

**Agent Efficiency:**
- Average chat duration: 5-10 minutes
- Chats handled per agent per day: > 20
- Agent idle time: < 30% of online time

**System Performance:**
- Message delivery success: > 99%
- System uptime: > 99%
- Average response time: < 2 seconds

**Business Impact:**
- Reduction in phone support calls: 30%+
- Customer issue resolution: 80%+
- Support cost per chat: Track and reduce

---

## 🔄 User Workflows

### Workflow 1: Agent Starts Shift
```
1. Agent opens browser
2. Navigates to agent login page
3. Enters secret access code
4. Clicks "Login"
5. System verifies code
6. Agent sees dashboard
7. Status set to "Available"
8. Agent waits for customers
```

### Workflow 2: Customer Gets Help (No Queue)
```
1. Customer visits chat URL
2. Enters phone number
3. System checks agent availability
4. Agent 1 is available
5. Customer shown to Agent 1
6. Agent 1 clicks "Accept"
7. Chat window opens for both
8. Conversation happens
9. Issue resolved
10. Agent clicks "End Chat"
11. Customer sees "Chat ended" message
12. Agent becomes available again
```

### Workflow 3: Customer Waits in Queue
```
1. Customer visits chat URL
2. Enters phone number
3. System checks: All 3 agents busy
4. Customer added to queue at position #2
5. Customer sees "You are #2 in queue, estimated wait: 5 mins"
6. Customer waits...
7. Agent 2 finishes their chat
8. Customer #1 gets assigned to Agent 2
9. Customer moves to position #1
10. Customer sees "You are #1 in queue"
11. Agent 3 finishes their chat
12. Customer gets assigned to Agent 3
13. Chat begins
```

### Workflow 4: Multiple Agents Handle Rush Hour
```
Time: 11:00 AM (Peak hour)

- 5 customers waiting in queue
- Agent 1: Chatting with Customer A
- Agent 2: Chatting with Customer B
- Agent 3: Just logged in, sees queue

11:05 AM:
- Agent 3 accepts Customer C (position #1 in queue)
- 4 customers remaining in queue

11:10 AM:
- Agent 1 finishes with Customer A
- Agent 1 sees Customer D (now #1 in queue)
- Agent 1 accepts Customer D
- 3 customers remaining

11:15 AM:
- Agent 2 finishes with Customer B
- Agent 2 accepts Customer E
- 2 customers remaining

11:20 AM:
- New customer F joins queue
- 3 customers in queue

11:25 AM:
- Agent 3 finishes with Customer C
- Agent 3 accepts Customer G (who waited longest)
- 2 customers remaining (F and H)
```

---

## 🎯 Acceptance Criteria Summary

### The system is complete when:

**Agent Side:**
- ✅ 3+ agents can login with secret codes
- ✅ Agents can see waiting customers in queue
- ✅ Agents can accept customers one at a time
- ✅ Agents can send and receive messages in real-time
- ✅ Agents can end chat sessions
- ✅ Agents get notifications for new customers
- ✅ Agent status (Available/Busy) updates automatically
- ✅ Agents can logout safely

**Customer Side:**
- ✅ Customers can access chat via URL
- ✅ Customers provide phone/email to start
- ✅ Customers see queue position if waiting
- ✅ Customers get connected when agent accepts
- ✅ Customers can send and receive messages in real-time
- ✅ Customers can end chat sessions
- ✅ Customers see when agent is typing

**System Side:**
- ✅ Queue works in FIFO order
- ✅ Multiple agents share the same queue
- ✅ No customer assigned to multiple agents
- ✅ Messages delivered within 2 seconds
- ✅ All messages saved permanently
- ✅ System handles 3-10 concurrent chats
- ✅ System recovers from network issues
- ✅ Data is secure and encrypted

---

## 📝 Business Rules Summary

### Critical Rules That Must Be Enforced:

1. **One agent, one customer** - Agent cannot handle multiple chats
2. **FIFO queue** - First come, first served
3. **No duplicate assignment** - Customer shown to one agent only
4. **Mandatory identification** - Customer must provide phone/email
5. **Unique access codes** - Each agent has different code
6. **No concurrent logins** - Same code cannot login twice
7. **Session persistence** - Chat survives page refresh
8. **Idle timeout** - 20 minutes of inactivity ends chat
9. **Maximum wait** - 10 minutes then customer removed from queue
10. **Shared queue** - All agents see the same waiting customers

---

## 🔮 Future Considerations

### Things to Think About Later:

**Phase 2 Features:**
- Agent performance dashboard
- Customer satisfaction ratings
- Canned responses library
- Chat transfer between agents
- Supervisor monitoring view
- Integration with Gold Kinen CRM
- SMS/Email notifications

**Scalability:**
- Support for 50+ agents
- AI-powered suggested responses
- Automatic language translation
- Mobile native apps
- Voice/video chat capabilities

**Analytics:**
- Detailed reporting dashboard
- Customer sentiment analysis
- Agent productivity metrics
- Peak hours identification
- Common issue categorization

---

## ✅ Sign-off & Approval

### Stakeholder Review Checklist:

**Business Team:**
- [ ] All required features are included
- [ ] Workflows make business sense
- [ ] Agent experience is practical
- [ ] Customer experience is user-friendly
- [ ] Success metrics are measurable

**Support Team:**
- [ ] Agent dashboard is usable
- [ ] Queue system is fair
- [ ] Notifications are helpful
- [ ] Chat interface is efficient

**Technical Team:**
- [ ] Requirements are clear and testable
- [ ] Performance targets are realistic
- [ ] Security requirements are adequate
- [ ] Scalability is considered

**Gold Kinen Management:**
- [ ] Aligns with company goals
- [ ] Budget is approved
- [ ] Timeline is acceptable
- [ ] Ready to proceed to technical design

---

## 📞 Questions & Clarifications

### If You Need to Change Anything:

**Contact:** [Your Email/Phone]

**How to Request Changes:**
1. Identify the section number
2. Describe what needs to change
3. Explain why it needs to change
4. Provide the new requirement

**Example Change Request:**
```
Section: Feature 4 - Queue Management
Current: Maximum queue size is 50 customers
Requested Change: Increase to 100 customers
Reason: We expect high volume during promotions
```

---

## 📄 Document Version History

| Version | Date | Changes | Author |
|---------|------|---------|--------|
| 1.0 | April 26, 2026 | Initial requirements document | AI Assistant |

---

**END OF REQUIREMENTS DOCUMENT**

---

## 🚀 Next Step

Once this document is **approved**, we will create the **Technical Design Document** that explains HOW to build this system.

The technical document will include:
- Technology stack choices
- System architecture
- Database design
- API specifications
- Implementation plan
- Development timeline

**Please review, provide feedback, and approve to proceed! ✅**
