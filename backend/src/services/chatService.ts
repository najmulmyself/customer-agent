import pool from '../config/database';
import { ChatSession, Message } from '../types/models';
import { v4 as uuidv4 } from 'uuid';
import logger from '../utils/logger';

export class ChatService {
  // Start a chat session (when agent accepts customer)
  async startChatSession(sessionId: string, agentId: number): Promise<ChatSession | null> {
    try {
      const result = await pool.query(
        `UPDATE chat_sessions 
         SET agent_id = $1, 
             status = 'active', 
             started_at = NOW(),
             updated_at = NOW()
         WHERE session_id = $2 AND status = 'waiting'
         RETURNING *`,
        [agentId, sessionId]
      );

      if (result.rows.length > 0) {
        logger.info(`Chat session started: ${sessionId} with agent ${agentId}`);
        return result.rows[0];
      }

      return null;
    } catch (error) {
      logger.error('Start chat session error:', error);
      throw error;
    }
  }

  // End a chat session
  async endChatSession(
    sessionId: string,
    endedBy: 'customer' | 'agent' | 'system'
  ): Promise<boolean> {
    try {
      const result = await pool.query(
        `UPDATE chat_sessions 
         SET status = 'ended',
             ended_at = NOW(),
             ended_by = $1,
             duration_seconds = EXTRACT(EPOCH FROM (NOW() - started_at)),
             updated_at = NOW()
         WHERE session_id = $2 AND status = 'active'
         RETURNING *`,
        [endedBy, sessionId]
      );

      if (result.rows.length > 0) {
        // Update customer total chats
        await pool.query(
          `UPDATE customers 
           SET total_chats = total_chats + 1
           WHERE id = $1`,
          [result.rows[0].customer_id]
        );

        logger.info(`Chat session ended: ${sessionId} by ${endedBy}`);
        return true;
      }

      return false;
    } catch (error) {
      logger.error('End chat session error:', error);
      throw error;
    }
  }

  // Get chat session by ID
  async getChatSession(sessionId: string): Promise<ChatSession | null> {
    try {
      const result = await pool.query(
        'SELECT * FROM chat_sessions WHERE session_id = $1',
        [sessionId]
      );

      return result.rows.length > 0 ? result.rows[0] : null;
    } catch (error) {
      logger.error('Get chat session error:', error);
      throw error;
    }
  }

  // Get active chat session for agent
  async getAgentActiveSession(agentId: number): Promise<ChatSession | null> {
    try {
      const result = await pool.query(
        `SELECT * FROM chat_sessions 
         WHERE agent_id = $1 AND status = 'active'
         ORDER BY started_at DESC
         LIMIT 1`,
        [agentId]
      );

      return result.rows.length > 0 ? result.rows[0] : null;
    } catch (error) {
      logger.error('Get agent active session error:', error);
      throw error;
    }
  }

  // Save a message
  async saveMessage(
    sessionId: string,
    senderType: 'customer' | 'agent',
    senderId: number,
    messageText: string,
    messageType: string = 'text'
  ): Promise<Message> {
    try {
      const messageId = uuidv4();
      
      const result = await pool.query(
        `INSERT INTO messages (
          message_id, session_id, sender_type, sender_id, 
          message_text, message_type, is_read, created_at
        )
         VALUES ($1, $2, $3, $4, $5, $6, false, NOW())
         RETURNING *`,
        [messageId, sessionId, senderType, senderId, messageText, messageType]
      );

      logger.info(`Message saved: ${messageId} in session ${sessionId}`);
      return result.rows[0];
    } catch (error) {
      logger.error('Save message error:', error);
      throw error;
    }
  }

  // Get chat history
  async getChatHistory(sessionId: string, limit: number = 100): Promise<Message[]> {
    try {
      const result = await pool.query(
        `SELECT * FROM messages 
         WHERE session_id = $1
         ORDER BY created_at ASC
         LIMIT $2`,
        [sessionId, limit]
      );

      return result.rows;
    } catch (error) {
      logger.error('Get chat history error:', error);
      throw error;
    }
  }

  // Mark messages as read
  async markMessagesAsRead(sessionId: string, readerType: 'customer' | 'agent'): Promise<number> {
    try {
      // Mark messages from the opposite sender as read
      const senderType = readerType === 'customer' ? 'agent' : 'customer';
      
      const result = await pool.query(
        `UPDATE messages 
         SET is_read = true
         WHERE session_id = $1 
         AND sender_type = $2 
         AND is_read = false
         RETURNING id`,
        [sessionId, senderType]
      );

      return result.rows.length;
    } catch (error) {
      logger.error('Mark messages as read error:', error);
      throw error;
    }
  }

  // Get unread message count
  async getUnreadCount(sessionId: string, readerType: 'customer' | 'agent'): Promise<number> {
    try {
      const senderType = readerType === 'customer' ? 'agent' : 'customer';
      
      const result = await pool.query(
        `SELECT COUNT(*) as count FROM messages 
         WHERE session_id = $1 
         AND sender_type = $2 
         AND is_read = false`,
        [sessionId, senderType]
      );

      return parseInt(result.rows[0].count);
    } catch (error) {
      logger.error('Get unread count error:', error);
      throw error;
    }
  }

  // Get chat session with customer and agent details
  async getChatSessionDetails(sessionId: string): Promise<any> {
    try {
      const result = await pool.query(
        `SELECT 
          cs.*,
          c.customer_name, c.customer_identifier, c.contact_type,
          a.agent_name, a.agent_code
         FROM chat_sessions cs
         INNER JOIN customers c ON cs.customer_id = c.id
         LEFT JOIN agents a ON cs.agent_id = a.id
         WHERE cs.session_id = $1`,
        [sessionId]
      );

      return result.rows.length > 0 ? result.rows[0] : null;
    } catch (error) {
      logger.error('Get chat session details error:', error);
      throw error;
    }
  }

  // Get all active sessions
  async getActiveSessions(): Promise<any[]> {
    try {
      const result = await pool.query(
        `SELECT 
          cs.*,
          c.customer_name, c.customer_identifier,
          a.agent_name, a.agent_code
         FROM chat_sessions cs
         INNER JOIN customers c ON cs.customer_id = c.id
         INNER JOIN agents a ON cs.agent_id = a.id
         WHERE cs.status = 'active'
         ORDER BY cs.started_at DESC`
      );

      return result.rows;
    } catch (error) {
      logger.error('Get active sessions error:', error);
      throw error;
    }
  }
}

export default new ChatService();
