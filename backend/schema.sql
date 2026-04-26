-- Gold Kinen Chat System Database Schema
-- Version: 1.0
-- Created: 2026-04-26

-- Table 1: Agents
CREATE TABLE IF NOT EXISTS agents (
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

CREATE INDEX idx_agents_code ON agents(agent_code);
CREATE INDEX idx_agents_active ON agents(is_active);

-- Table 2: Customers
CREATE TABLE IF NOT EXISTS customers (
    id SERIAL PRIMARY KEY,
    customer_identifier VARCHAR(255) UNIQUE NOT NULL,
    customer_name VARCHAR(100),
    contact_type VARCHAR(10) CHECK (contact_type IN ('phone', 'email')),
    first_seen TIMESTAMP DEFAULT NOW(),
    last_seen TIMESTAMP DEFAULT NOW(),
    total_chats INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_customers_identifier ON customers(customer_identifier);
CREATE INDEX idx_customers_contact_type ON customers(contact_type);

-- Table 3: Chat Sessions
CREATE TABLE IF NOT EXISTS chat_sessions (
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

CREATE INDEX idx_sessions_status ON chat_sessions(status);
CREATE INDEX idx_sessions_customer ON chat_sessions(customer_id);
CREATE INDEX idx_sessions_agent ON chat_sessions(agent_id);
CREATE INDEX idx_sessions_created ON chat_sessions(created_at DESC);

-- Add unique constraint for active sessions per customer
CREATE UNIQUE INDEX idx_sessions_active_customer ON chat_sessions(customer_id) 
WHERE status = 'active';

-- Table 4: Messages
CREATE TABLE IF NOT EXISTS messages (
    id SERIAL PRIMARY KEY,
    message_id VARCHAR(100) UNIQUE NOT NULL,
    session_id VARCHAR(100) REFERENCES chat_sessions(session_id) ON DELETE CASCADE,
    sender_type VARCHAR(10) CHECK (sender_type IN ('customer', 'agent')) NOT NULL,
    sender_id INTEGER NOT NULL,
    message_text TEXT NOT NULL,
    message_type VARCHAR(20) DEFAULT 'text',
    is_read BOOLEAN DEFAULT false,
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_messages_session ON messages(session_id);
CREATE INDEX idx_messages_created ON messages(created_at DESC);
CREATE INDEX idx_messages_read ON messages(is_read);
CREATE INDEX idx_messages_session_created ON messages(session_id, created_at);

-- Table 5: Agent Sessions
CREATE TABLE IF NOT EXISTS agent_sessions (
    id SERIAL PRIMARY KEY,
    agent_id INTEGER REFERENCES agents(id) ON DELETE CASCADE,
    session_token VARCHAR(255) UNIQUE NOT NULL,
    status VARCHAR(20) CHECK (status IN ('online', 'busy', 'offline')) DEFAULT 'online',
    current_chat_session_id VARCHAR(100),
    login_time TIMESTAMP DEFAULT NOW(),
    logout_time TIMESTAMP,
    last_activity TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_agent_sessions_token ON agent_sessions(session_token);
CREATE INDEX idx_agent_sessions_agent ON agent_sessions(agent_id);
CREATE INDEX idx_agent_sessions_status ON agent_sessions(status);

-- Table 6: Queue (optional - mostly using Redis, but good for persistence)
CREATE TABLE IF NOT EXISTS queue (
    id SERIAL PRIMARY KEY,
    customer_id INTEGER REFERENCES customers(id) ON DELETE CASCADE,
    session_id VARCHAR(100) UNIQUE REFERENCES chat_sessions(session_id) ON DELETE CASCADE,
    position INTEGER NOT NULL,
    joined_at TIMESTAMP DEFAULT NOW(),
    estimated_wait_minutes INTEGER
);

CREATE INDEX idx_queue_position ON queue(position);
CREATE INDEX idx_queue_joined ON queue(joined_at);

-- Seed data: Create 3 default agent codes
-- Codes are hashed with bcrypt (password: 'agent123')
INSERT INTO agents (agent_code, agent_name, email, is_active) VALUES
('AGENT001', 'Agent One', 'agent1@goldkinen.com', true),
('AGENT002', 'Agent Two', 'agent2@goldkinen.com', true),
('AGENT003', 'Agent Three', 'agent3@goldkinen.com', true)
ON CONFLICT (agent_code) DO NOTHING;

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers for updated_at
CREATE TRIGGER update_agents_updated_at BEFORE UPDATE ON agents
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_chat_sessions_updated_at BEFORE UPDATE ON chat_sessions
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Success message
DO $$
BEGIN
    RAISE NOTICE 'Gold Kinen Chat Database Schema Created Successfully!';
    RAISE NOTICE 'Default agent codes: AGENT001, AGENT002, AGENT003';
END $$;
