import { Request, Response } from 'express';
import agentService from '../services/agentService';
import customerService from '../services/customerService';
import chatService from '../services/chatService';
import logger from '../utils/logger';
import { getIO } from '../server';

export class AgentController {
  // POST /api/agent/login
  async login(req: Request, res: Response) {
    try {
      const { agentCode } = req.body;

      if (!agentCode) {
        return res.status(400).json({ error: 'Agent code is required' });
      }

      const result = await agentService.login(agentCode);

      if (!result) {
        return res.status(401).json({ error: 'Invalid agent code' });
      }

      res.json({
        success: true,
        token: result.token,
        agent: result.agent,
      });
    } catch (error) {
      logger.error('Agent login controller error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  // POST /api/agent/logout
  async logout(req: Request, res: Response) {
    try {
      const agentId = (req as any).agentId; // From auth middleware

      await agentService.logout(agentId);

      res.json({ success: true, message: 'Logged out successfully' });
    } catch (error) {
      logger.error('Agent logout controller error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  // GET /api/agent/dashboard
  async getDashboard(req: Request, res: Response) {
    try {
      const agentId = (req as any).agentId;

      const agent = await agentService.getAgentById(agentId);
      const waitingCustomers = await customerService.getWaitingCustomers();
      const queueLength = await customerService.getQueueLength();
      const agentSession = await agentService.getAgentSession(agentId);
      const activeSession = await chatService.getAgentActiveSession(agentId);

      res.json({
        success: true,
        agent,
        waitingCustomers,
        queueLength,
        status: agentSession?.status || 'offline',
        activeSession,
      });
    } catch (error) {
      logger.error('Get dashboard controller error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  // POST /api/agent/accept-customer
  async acceptCustomer(req: Request, res: Response) {
    try {
      const agentId = (req as any).agentId;
      const { sessionId } = req.body;

      if (!sessionId) {
        return res.status(400).json({ error: 'Session ID is required' });
      }

      // Remove from queue
      const removed = await customerService.removeFromQueue(sessionId);

      if (!removed) {
        return res.status(404).json({ error: 'Customer not found in queue' });
      }

      // Start chat session
      const chatSession = await chatService.startChatSession(sessionId, agentId);

      if (!chatSession) {
        return res.status(500).json({ error: 'Failed to start chat session' });
      }

      // Update agent status to busy
      await agentService.updateStatus(agentId, 'busy');

      // Update agent session with current chat
      await agentService.updateCurrentChat(agentId, sessionId);

      // Emit WebSocket event to notify customer
      const io = getIO();
      if (io) {
        io.emit('chat:accepted', {
          sessionId,
          message: 'An agent has accepted your chat',
        });
      }

      res.json({
        success: true,
        message: 'Customer accepted',
        sessionId,
        chatSession,
      });
    } catch (error) {
      logger.error('Accept customer controller error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  // POST /api/agent/end-session
  async endSession(req: Request, res: Response) {
    try {
      const agentId = (req as any).agentId;
      const { sessionId } = req.body;

      if (!sessionId) {
        return res.status(400).json({ error: 'Session ID is required' });
      }

      // Get session info before ending
      const session = await chatService.getChatSession(sessionId);
      
      if (!session || session.status !== 'active') {
        return res.status(404).json({ error: 'Active session not found' });
      }

      // End the chat session
      const ended = await chatService.endChatSession(sessionId, 'agent');

      if (!ended) {
        return res.status(404).json({ error: 'Failed to end session' });
      }

      // Update agent status to online
      await agentService.updateStatus(agentId, 'online');

      // Clear current chat from agent session
      await agentService.updateCurrentChat(agentId, null);

      res.json({
        success: true,
        message: 'Session ended successfully',
      });
    } catch (error) {
      logger.error('End session controller error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }
}

export default new AgentController();
