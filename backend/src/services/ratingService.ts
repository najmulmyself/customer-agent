import pool from '../config/database';
import logger from '../utils/logger';
import analyticsService from './analyticsService';

interface Rating {
  id: number;
  sessionId: string;
  customerId: number;
  agentId: number;
  rating: number;
  feedback: string | null;
  createdAt: Date;
}

class RatingService {
  // Submit a rating for a chat session
  async submitRating(
    sessionId: string,
    customerId: number,
    rating: number,
    feedback?: string
  ): Promise<Rating> {
    try {
      // Validate rating
      if (rating < 1 || rating > 5) {
        throw new Error('Rating must be between 1 and 5');
      }

      // Get agent ID from session
      const sessionResult = await pool.query(
        `SELECT agent_id, status FROM chat_sessions WHERE session_id = $1`,
        [sessionId]
      );

      if (sessionResult.rows.length === 0) {
        throw new Error('Session not found');
      }

      const { agent_id: agentId, status } = sessionResult.rows[0];

      if (status !== 'completed') {
        throw new Error('Cannot rate an incomplete session');
      }

      if (!agentId) {
        throw new Error('Session has no assigned agent');
      }

      // Insert rating
      const result = await pool.query(
        `INSERT INTO ratings (session_id, customer_id, agent_id, rating, feedback)
         VALUES ($1, $2, $3, $4, $5)
         ON CONFLICT (session_id) 
         DO UPDATE SET rating = $4, feedback = $5, created_at = NOW()
         RETURNING *`,
        [sessionId, customerId, agentId, rating, feedback || null]
      );

      // Update agent analytics
      await analyticsService.updateAgentDailyAnalytics(agentId);

      logger.info(`Rating submitted for session ${sessionId}: ${rating} stars`);
      return result.rows[0];
    } catch (error) {
      logger.error('Error submitting rating:', error);
      throw error;
    }
  }

  // Get rating for a session
  async getRatingBySession(sessionId: string): Promise<Rating | null> {
    try {
      const result = await pool.query(
        `SELECT * FROM ratings WHERE session_id = $1`,
        [sessionId]
      );
      return result.rows[0] || null;
    } catch (error) {
      logger.error('Error getting rating:', error);
      throw error;
    }
  }

  // Get all ratings for an agent
  async getAgentRatings(agentId: number, limit: number = 50): Promise<Rating[]> {
    try {
      const result = await pool.query(
        `SELECT r.*, cs.customer_id, c.name as customer_name
         FROM ratings r
         JOIN chat_sessions cs ON cs.session_id = r.session_id
         JOIN customers c ON c.id = cs.customer_id
         WHERE r.agent_id = $1
         ORDER BY r.created_at DESC
         LIMIT $2`,
        [agentId, limit]
      );
      return result.rows;
    } catch (error) {
      logger.error('Error getting agent ratings:', error);
      throw error;
    }
  }

  // Get ratings statistics for an agent
  async getAgentRatingStats(agentId: number): Promise<any> {
    try {
      const result = await pool.query(
        `SELECT 
          COUNT(*) as total_ratings,
          AVG(rating)::NUMERIC(3,2) as avg_rating,
          COUNT(CASE WHEN rating = 5 THEN 1 END) as five_star,
          COUNT(CASE WHEN rating = 4 THEN 1 END) as four_star,
          COUNT(CASE WHEN rating = 3 THEN 1 END) as three_star,
          COUNT(CASE WHEN rating = 2 THEN 1 END) as two_star,
          COUNT(CASE WHEN rating = 1 THEN 1 END) as one_star
         FROM ratings
         WHERE agent_id = $1`,
        [agentId]
      );

      return result.rows[0];
    } catch (error) {
      logger.error('Error getting agent rating stats:', error);
      throw error;
    }
  }

  // Check if session can be rated
  async canRateSession(sessionId: string, customerId: number): Promise<boolean> {
    try {
      const result = await pool.query(
        `SELECT status, customer_id FROM chat_sessions WHERE session_id = $1`,
        [sessionId]
      );

      if (result.rows.length === 0) {
        return false;
      }

      const { status, customer_id } = result.rows[0];
      return status === 'completed' && customer_id === customerId;
    } catch (error) {
      logger.error('Error checking if session can be rated:', error);
      return false;
    }
  }
}

export default new RatingService();
