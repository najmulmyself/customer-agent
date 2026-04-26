import pool from '../config/database';
import logger from '../utils/logger';

interface Message {
  id: number;
  message_id: string;
  session_id: string;
  sender_type: 'customer' | 'agent';
  sender_id: number;
  message: string;
  created_at: Date;
  attachments?: any[];
}

interface ChatSession {
  session_id: string;
  customer_id: number;
  agent_id: number | null;
  status: string;
  created_at: Date;
  started_at: Date | null;
  ended_at: Date | null;
  customer_name: string;
  agent_name: string | null;
}

class ChatHistoryService {
  // Get all messages for a session
  async getSessionHistory(sessionId: string): Promise<Message[]> {
    try {
      const result = await pool.query(
        `SELECT m.*, 
          COALESCE(
            json_agg(
              json_build_object(
                'id', a.id,
                'file_name', a.file_name,
                'file_type', a.file_type,
                'file_size', a.file_size,
                'file_url', a.file_url
              )
            ) FILTER (WHERE a.id IS NOT NULL), 
            '[]'
          ) as attachments
         FROM messages m
         LEFT JOIN attachments a ON a.message_id = m.message_id
         WHERE m.session_id = $1
         GROUP BY m.id, m.message_id, m.session_id, m.sender_type, m.sender_id, m.message, m.created_at
         ORDER BY m.created_at ASC`,
        [sessionId]
      );
      return result.rows;
    } catch (error) {
      logger.error('Error getting session history:', error);
      throw error;
    }
  }

  // Get all chat sessions for a customer
  async getCustomerChatHistory(customerId: number, limit: number = 50): Promise<ChatSession[]> {
    try {
      const result = await pool.query(
        `SELECT 
          cs.*,
          c.name as customer_name,
          a.name as agent_name
         FROM chat_sessions cs
         LEFT JOIN customers c ON c.id = cs.customer_id
         LEFT JOIN agents a ON a.id = cs.agent_id
         WHERE cs.customer_id = $1
         ORDER BY cs.created_at DESC
         LIMIT $2`,
        [customerId, limit]
      );
      return result.rows;
    } catch (error) {
      logger.error('Error getting customer chat history:', error);
      throw error;
    }
  }

  // Get all chat sessions handled by an agent
  async getAgentChatHistory(agentId: number, limit: number = 50): Promise<ChatSession[]> {
    try {
      const result = await pool.query(
        `SELECT 
          cs.*,
          c.name as customer_name,
          a.name as agent_name
         FROM chat_sessions cs
         LEFT JOIN customers c ON c.id = cs.customer_id
         LEFT JOIN agents a ON a.id = cs.agent_id
         WHERE cs.agent_id = $1
         ORDER BY cs.created_at DESC
         LIMIT $2`,
        [agentId, limit]
      );
      return result.rows;
    } catch (error) {
      logger.error('Error getting agent chat history:', error);
      throw error;
    }
  }

  // Search messages across all sessions
  async searchMessages(query: string, userId?: number, userType?: 'customer' | 'agent', limit: number = 100): Promise<any[]> {
    try {
      let queryText = `
        SELECT 
          m.*,
          cs.customer_id,
          cs.agent_id,
          c.name as customer_name,
          a.name as agent_name
        FROM messages m
        JOIN chat_sessions cs ON cs.session_id = m.session_id
        LEFT JOIN customers c ON c.id = cs.customer_id
        LEFT JOIN agents a ON a.id = cs.agent_id
        WHERE m.message ILIKE $1
      `;
      
      const params: any[] = [`%${query}%`];
      
      if (userId && userType === 'customer') {
        queryText += ` AND cs.customer_id = $2`;
        params.push(userId);
      } else if (userId && userType === 'agent') {
        queryText += ` AND cs.agent_id = $2`;
        params.push(userId);
      }
      
      queryText += ` ORDER BY m.created_at DESC LIMIT $${params.length + 1}`;
      params.push(limit);
      
      const result = await pool.query(queryText, params);
      return result.rows;
    } catch (error) {
      logger.error('Error searching messages:', error);
      throw error;
    }
  }

  // Get session details with metadata
  async getSessionDetails(sessionId: string): Promise<any> {
    try {
      const result = await pool.query(
        `SELECT 
          cs.*,
          c.name as customer_name,
          c.email as customer_email,
          a.name as agent_name,
          a.email as agent_email,
          r.rating,
          r.feedback,
          (SELECT COUNT(*) FROM messages WHERE session_id = cs.session_id) as message_count,
          EXTRACT(EPOCH FROM (cs.ended_at - cs.started_at)) as duration_seconds
         FROM chat_sessions cs
         LEFT JOIN customers c ON c.id = cs.customer_id
         LEFT JOIN agents a ON a.id = cs.agent_id
         LEFT JOIN ratings r ON r.session_id = cs.session_id
         WHERE cs.session_id = $1`,
        [sessionId]
      );
      return result.rows[0];
    } catch (error) {
      logger.error('Error getting session details:', error);
      throw error;
    }
  }
}

export default new ChatHistoryService();
