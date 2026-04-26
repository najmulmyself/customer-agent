-- Week 3-4 Database Schema Extensions
-- Run this after the base schema

-- File attachments table
CREATE TABLE IF NOT EXISTS attachments (
    id SERIAL PRIMARY KEY,
    message_id VARCHAR(100),
    session_id VARCHAR(100) REFERENCES chat_sessions(session_id),
    file_name VARCHAR(255) NOT NULL,
    file_type VARCHAR(50) NOT NULL,
    file_size INTEGER NOT NULL,
    file_url TEXT NOT NULL,
    uploaded_by VARCHAR(10) NOT NULL,
    uploader_id INTEGER,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Customer ratings table
CREATE TABLE IF NOT EXISTS ratings (
    id SERIAL PRIMARY KEY,
    session_id VARCHAR(100) REFERENCES chat_sessions(session_id) UNIQUE,
    customer_id INTEGER REFERENCES customers(id),
    agent_id INTEGER REFERENCES agents(id),
    rating INTEGER CHECK (rating BETWEEN 1 AND 5),
    feedback TEXT,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Agent analytics table
CREATE TABLE IF NOT EXISTS agent_analytics (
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
    updated_at TIMESTAMP DEFAULT NOW(),
    UNIQUE(agent_id, date)
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_attachments_session ON attachments(session_id);
CREATE INDEX IF NOT EXISTS idx_ratings_agent ON ratings(agent_id);
CREATE INDEX IF NOT EXISTS idx_analytics_agent_date ON agent_analytics(agent_id, date);

-- Update sessions table
ALTER TABLE chat_sessions ADD COLUMN IF NOT EXISTS started_at TIMESTAMP;
ALTER TABLE chat_sessions ADD COLUMN IF NOT EXISTS ended_at TIMESTAMP;
ALTER TABLE chat_sessions ADD COLUMN IF NOT EXISTS first_response_at TIMESTAMP;
