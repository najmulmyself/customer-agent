import pool from '../config/database';
import { Agent, AgentSession } from '../types/models';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';
import { v4 as uuidv4 } from 'uuid';
import logger from '../utils/logger';

const JWT_SECRET = process.env.JWT_SECRET || 'default_secret_key_change_in_production';

export class AgentService {
  // Agent login
  async login(agentCode: string): Promise<{ token: string; agent: Partial<Agent> } | null> {
    try {
      // Find agent by code
      const result = await pool.query(
        'SELECT * FROM agents WHERE agent_code = $1 AND is_active = true',
        [agentCode]
      );

      if (result.rows.length === 0) {
        logger.warn(`Login attempt with invalid code: ${agentCode}`);
        return null;
      }

      const agent = result.rows[0] as Agent;

      // Update last login
      await pool.query(
        'UPDATE agents SET last_login = NOW() WHERE id = $1',
        [agent.id]
      );

      // Generate JWT token
      const token = jwt.sign(
        {
          agentId: agent.id,
          agentCode: agent.agent_code,
          agentName: agent.agent_name,
        },
        JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRY || '8h' } as jwt.SignOptions
      );

      // Create agent session
      const sessionToken = uuidv4();
      await pool.query(
        `INSERT INTO agent_sessions (agent_id, session_token, status, login_time, last_activity)
         VALUES ($1, $2, 'online', NOW(), NOW())`,
        [agent.id, sessionToken]
      );

      logger.info(`Agent logged in: ${agent.agent_name} (ID: ${agent.id})`);

      return {
        token,
        agent: {
          id: agent.id,
          agent_code: agent.agent_code,
          agent_name: agent.agent_name,
          email: agent.email,
        },
      };
    } catch (error) {
      logger.error('Agent login error:', error);
      throw error;
    }
  }

  // Agent logout
  async logout(agentId: number): Promise<boolean> {
    try {
      // Update agent session
      await pool.query(
        `UPDATE agent_sessions 
         SET status = 'offline', logout_time = NOW()
         WHERE agent_id = $1 AND status != 'offline'`,
        [agentId]
      );

      logger.info(`Agent logged out: ID ${agentId}`);
      return true;
    } catch (error) {
      logger.error('Agent logout error:', error);
      throw error;
    }
  }

  // Get agent by ID
  async getAgentById(agentId: number): Promise<Agent | null> {
    try {
      const result = await pool.query(
        'SELECT * FROM agents WHERE id = $1',
        [agentId]
      );

      return result.rows.length > 0 ? result.rows[0] : null;
    } catch (error) {
      logger.error('Get agent error:', error);
      throw error;
    }
  }

  // Get online agents
  async getOnlineAgents(): Promise<Agent[]> {
    try {
      const result = await pool.query(
        `SELECT a.* FROM agents a
         INNER JOIN agent_sessions s ON a.id = s.agent_id
         WHERE s.status IN ('online', 'busy') AND s.logout_time IS NULL
         ORDER BY a.agent_name`
      );

      return result.rows;
    } catch (error) {
      logger.error('Get online agents error:', error);
      throw error;
    }
  }

  // Update agent status
  async updateStatus(agentId: number, status: 'online' | 'busy' | 'offline'): Promise<boolean> {
    try {
      await pool.query(
        `UPDATE agent_sessions 
         SET status = $1, last_activity = NOW()
         WHERE agent_id = $2 AND logout_time IS NULL`,
        [status, agentId]
      );

      return true;
    } catch (error) {
      logger.error('Update agent status error:', error);
      throw error;
    }
  }

  // Get agent's current session
  async getAgentSession(agentId: number): Promise<AgentSession | null> {
    try {
      const result = await pool.query(
        `SELECT * FROM agent_sessions 
         WHERE agent_id = $1 AND logout_time IS NULL
         ORDER BY login_time DESC LIMIT 1`,
        [agentId]
      );

      return result.rows.length > 0 ? result.rows[0] : null;
    } catch (error) {
      logger.error('Get agent session error:', error);
      throw error;
    }
  }
  // Update agent's current chat session
  async updateCurrentChat(agentId: number, chatSessionId: string | null): Promise<boolean> {
    try {
      await pool.query(
        `UPDATE agent_sessions 
         SET current_chat_session_id = $1, last_activity = NOW()
         WHERE agent_id = $2 AND logout_time IS NULL`,
        [chatSessionId, agentId]
      );

      return true;
    } catch (error) {
      logger.error('Update current chat error:', error);
      throw error;
    }
  }
}

export default new AgentService();
