-- Database Seeding Script for Gold Kinen Chat System
-- Run this after running schema.sql

-- Clear existing test data (optional - uncomment if needed)
-- TRUNCATE TABLE messages, chat_sessions, agent_sessions, customers, agents RESTART IDENTITY CASCADE;

-- Insert test agents (if not already exist)
INSERT INTO agents (agent_code, agent_name, email, phone, is_active, created_at, updated_at)
VALUES 
  ('AGENT001', 'Agent One', 'agent1@goldkinen.com', '+8801711111111', true, NOW(), NOW()),
  ('AGENT002', 'Agent Two', 'agent2@goldkinen.com', '+8801722222222', true, NOW(), NOW()),
  ('AGENT003', 'Agent Three', 'agent3@goldkinen.com', '+8801733333333', true, NOW(), NOW())
ON CONFLICT (agent_code) DO NOTHING;

-- Insert test customers
INSERT INTO customers (customer_identifier, customer_name, contact_type, first_seen, last_seen, total_chats, created_at)
VALUES 
  ('+8801811111111', 'John Doe', 'phone', NOW() - INTERVAL '30 days', NOW() - INTERVAL '1 day', 5, NOW() - INTERVAL '30 days'),
  ('john.doe@example.com', 'John Doe', 'email', NOW() - INTERVAL '30 days', NOW() - INTERVAL '1 day', 5, NOW() - INTERVAL '30 days'),
  ('+8801822222222', 'Jane Smith', 'phone', NOW() - INTERVAL '20 days', NOW() - INTERVAL '2 days', 3, NOW() - INTERVAL '20 days'),
  ('jane.smith@example.com', 'Jane Smith', 'email', NOW() - INTERVAL '15 days', NOW() - INTERVAL '3 days', 2, NOW() - INTERVAL '15 days'),
  ('+8801833333333', 'Bob Wilson', 'phone', NOW() - INTERVAL '10 days', NOW() - INTERVAL '5 days', 1, NOW() - INTERVAL '10 days')
ON CONFLICT (customer_identifier) DO NOTHING;

-- Insert some completed chat sessions (historical data)
INSERT INTO chat_sessions (session_id, customer_id, agent_id, status, started_at, ended_at, duration_seconds, ended_by, created_at, updated_at)
SELECT 
  gen_random_uuid()::text,
  c.id,
  (SELECT id FROM agents ORDER BY RANDOM() LIMIT 1),
  'ended',
  NOW() - INTERVAL '5 days' - (random() * INTERVAL '10 days'),
  NOW() - INTERVAL '5 days' - (random() * INTERVAL '10 days') + INTERVAL '15 minutes',
  (random() * 900 + 300)::integer, -- 5-20 minutes
  (ARRAY['customer', 'agent', 'system'])[floor(random() * 3 + 1)],
  NOW() - INTERVAL '5 days',
  NOW() - INTERVAL '5 days'
FROM customers c
LIMIT 10;

-- Insert sample messages for some sessions
WITH sample_session AS (
  SELECT session_id, customer_id, agent_id 
  FROM chat_sessions 
  WHERE status = 'ended' 
  LIMIT 1
)
INSERT INTO messages (message_id, session_id, sender_type, sender_id, message_text, message_type, is_read, created_at)
SELECT 
  gen_random_uuid()::text,
  session_id,
  'customer',
  customer_id,
  'Hello, I need help with my account',
  'text',
  true,
  NOW() - INTERVAL '1 hour'
FROM sample_session
UNION ALL
SELECT 
  gen_random_uuid()::text,
  session_id,
  'agent',
  agent_id,
  'Hello! I''m here to help. What seems to be the issue?',
  'text',
  true,
  NOW() - INTERVAL '59 minutes'
FROM sample_session
UNION ALL
SELECT 
  gen_random_uuid()::text,
  session_id,
  'customer',
  customer_id,
  'I forgot my password',
  'text',
  true,
  NOW() - INTERVAL '58 minutes'
FROM sample_session
UNION ALL
SELECT 
  gen_random_uuid()::text,
  session_id,
  'agent',
  agent_id,
  'No problem! I can help you reset it. Can you verify your email address?',
  'text',
  true,
  NOW() - INTERVAL '57 minutes'
FROM sample_session;

-- Display inserted data
SELECT 'Agents:' as category, COUNT(*) as count FROM agents
UNION ALL
SELECT 'Customers:', COUNT(*) FROM customers
UNION ALL
SELECT 'Chat Sessions:', COUNT(*) FROM chat_sessions
UNION ALL
SELECT 'Messages:', COUNT(*) FROM messages;

-- Show agent codes for testing
SELECT 
  agent_code as "Test Agent Code",
  agent_name as "Agent Name",
  email as "Email"
FROM agents
WHERE is_active = true
ORDER BY agent_code;
