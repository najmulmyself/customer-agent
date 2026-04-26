import pool from '../config/database';
import logger from '../utils/logger';
import { startOfDay, startOfWeek, startOfMonth, endOfDay, format } from 'date-fns';

interface AgentStats {
  totalChats: number;
  totalMessages: number;
  avgResponseTimeSeconds: number;
  avgChatDurationSeconds: number;
  avgRating: number;
  activeSessions: number;
  completedToday: number;
}

interface DailyAnalytics {
  date: string;
  totalChats: number;
  totalMessages: number;
  avgRating: number;
  avgDuration: number;
}

class AnalyticsService {
  // Get real-time agent statistics
  async getAgentStats(agentId: number): Promise<AgentStats> {
    try {
      const today = startOfDay(new Date());
      
      // Get today's stats
      const todayResult = await pool.query(
        `SELECT 
          COUNT(DISTINCT CASE WHEN cs.status = 'completed' THEN cs.session_id END) as completed_today,
          COUNT(DISTINCT CASE WHEN cs.status = 'active' THEN cs.session_id END) as active_sessions,
          COUNT(m.id) as total_messages_today
         FROM chat_sessions cs
         LEFT JOIN messages m ON m.session_id = cs.session_id AND m.sender_type = 'agent'
         WHERE cs.agent_id = $1 AND cs.created_at >= $2`,
        [agentId, today]
      );

      // Get all-time stats
      const allTimeResult = await pool.query(
        `SELECT 
          COUNT(DISTINCT cs.session_id) as total_chats,
          COUNT(m.id) as total_messages,
          AVG(EXTRACT(EPOCH FROM (cs.first_response_at - cs.started_at)))::INTEGER as avg_response_time,
          AVG(EXTRACT(EPOCH FROM (cs.ended_at - cs.started_at)))::INTEGER as avg_duration,
          AVG(r.rating)::NUMERIC(3,2) as avg_rating
         FROM chat_sessions cs
         LEFT JOIN messages m ON m.session_id = cs.session_id AND m.sender_type = 'agent'
         LEFT JOIN ratings r ON r.session_id = cs.session_id
         WHERE cs.agent_id = $1 AND cs.status = 'completed'`,
        [agentId]
      );

      return {
        totalChats: parseInt(allTimeResult.rows[0].total_chats) || 0,
        totalMessages: parseInt(allTimeResult.rows[0].total_messages) || 0,
        avgResponseTimeSeconds: allTimeResult.rows[0].avg_response_time || 0,
        avgChatDurationSeconds: allTimeResult.rows[0].avg_duration || 0,
        avgRating: parseFloat(allTimeResult.rows[0].avg_rating) || 0,
        activeSessions: parseInt(todayResult.rows[0].active_sessions) || 0,
        completedToday: parseInt(todayResult.rows[0].completed_today) || 0,
      };
    } catch (error) {
      logger.error('Error getting agent stats:', error);
      throw error;
    }
  }

  // Get agent analytics for a specific period
  async getAgentAnalytics(agentId: number, period: 'today' | 'week' | 'month'): Promise<DailyAnalytics[]> {
    try {
      let startDate: Date;
      
      switch (period) {
        case 'today':
          startDate = startOfDay(new Date());
          break;
        case 'week':
          startDate = startOfWeek(new Date());
          break;
        case 'month':
          startDate = startOfMonth(new Date());
          break;
        default:
          startDate = startOfDay(new Date());
      }

      const result = await pool.query(
        `SELECT 
          DATE(cs.created_at) as date,
          COUNT(DISTINCT cs.session_id) as total_chats,
          COUNT(m.id) as total_messages,
          AVG(r.rating)::NUMERIC(3,2) as avg_rating,
          AVG(EXTRACT(EPOCH FROM (cs.ended_at - cs.started_at)))::INTEGER as avg_duration
         FROM chat_sessions cs
         LEFT JOIN messages m ON m.session_id = cs.session_id AND m.sender_type = 'agent'
         LEFT JOIN ratings r ON r.session_id = cs.session_id
         WHERE cs.agent_id = $1 
         AND cs.created_at >= $2
         AND cs.status = 'completed'
         GROUP BY DATE(cs.created_at)
         ORDER BY DATE(cs.created_at) ASC`,
        [agentId, startDate]
      );

      return result.rows.map(row => ({
        date: format(new Date(row.date), 'yyyy-MM-dd'),
        totalChats: parseInt(row.total_chats) || 0,
        totalMessages: parseInt(row.total_messages) || 0,
        avgRating: parseFloat(row.avg_rating) || 0,
        avgDuration: row.avg_duration || 0,
      }));
    } catch (error) {
      logger.error('Error getting agent analytics:', error);
      throw error;
    }
  }

  // Get agent ratings breakdown
  async getAgentRatings(agentId: number): Promise<any> {
    try {
      const result = await pool.query(
        `SELECT 
          rating,
          COUNT(*) as count,
          AVG(rating)::NUMERIC(3,2) as avg_rating,
          COUNT(*) * 100.0 / SUM(COUNT(*)) OVER () as percentage
         FROM ratings
         WHERE agent_id = $1
         GROUP BY rating
         ORDER BY rating DESC`,
        [agentId]
      );

      const totalResult = await pool.query(
        `SELECT 
          COUNT(*) as total_ratings,
          AVG(rating)::NUMERIC(3,2) as overall_avg
         FROM ratings
         WHERE agent_id = $1`,
        [agentId]
      );

      return {
        breakdown: result.rows,
        total: parseInt(totalResult.rows[0].total_ratings) || 0,
        average: parseFloat(totalResult.rows[0].overall_avg) || 0,
      };
    } catch (error) {
      logger.error('Error getting agent ratings:', error);
      throw error;
    }
  }

  // Get system-wide analytics (admin view)
  async getSystemAnalytics(period: 'today' | 'week' | 'month'): Promise<any> {
    try {
      let startDate: Date;
      
      switch (period) {
        case 'today':
          startDate = startOfDay(new Date());
          break;
        case 'week':
          startDate = startOfWeek(new Date());
          break;
        case 'month':
          startDate = startOfMonth(new Date());
          break;
        default:
          startDate = startOfDay(new Date());
      }

      const result = await pool.query(
        `SELECT 
          COUNT(DISTINCT cs.session_id) as total_chats,
          COUNT(DISTINCT cs.customer_id) as unique_customers,
          COUNT(DISTINCT cs.agent_id) as active_agents,
          AVG(EXTRACT(EPOCH FROM (cs.ended_at - cs.started_at)))::INTEGER as avg_duration,
          AVG(r.rating)::NUMERIC(3,2) as avg_rating
         FROM chat_sessions cs
         LEFT JOIN ratings r ON r.session_id = cs.session_id
         WHERE cs.created_at >= $1 AND cs.status = 'completed'`,
        [startDate]
      );

      return result.rows[0];
    } catch (error) {
      logger.error('Error getting system analytics:', error);
      throw error;
    }
  }

  // Update agent analytics (call this periodically or after chat completion)
  async updateAgentDailyAnalytics(agentId: number, date: Date = new Date()): Promise<void> {
    try {
      const dayStart = startOfDay(date);
      const dayEnd = endOfDay(date);

      await pool.query(
        `INSERT INTO agent_analytics (agent_id, date, total_chats, total_messages, avg_chat_duration_seconds, avg_rating)
         SELECT 
           $1 as agent_id,
           $2::DATE as date,
           COUNT(DISTINCT cs.session_id) as total_chats,
           COUNT(m.id) as total_messages,
           AVG(EXTRACT(EPOCH FROM (cs.ended_at - cs.started_at)))::INTEGER as avg_duration,
           AVG(r.rating)::NUMERIC(3,2) as avg_rating
         FROM chat_sessions cs
         LEFT JOIN messages m ON m.session_id = cs.session_id AND m.sender_type = 'agent'
         LEFT JOIN ratings r ON r.session_id = cs.session_id
         WHERE cs.agent_id = $1 
         AND cs.created_at >= $3 
         AND cs.created_at <= $4
         AND cs.status = 'completed'
         ON CONFLICT (agent_id, date) 
         DO UPDATE SET
           total_chats = EXCLUDED.total_chats,
           total_messages = EXCLUDED.total_messages,
           avg_chat_duration_seconds = EXCLUDED.avg_chat_duration_seconds,
           avg_rating = EXCLUDED.avg_rating,
           updated_at = NOW()`,
        [agentId, date, dayStart, dayEnd]
      );
    } catch (error) {
      logger.error('Error updating agent analytics:', error);
      throw error;
    }
  }
}

export default new AnalyticsService();
