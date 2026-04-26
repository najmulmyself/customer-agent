import { Request, Response } from 'express';
import chatHistoryService from '../services/chatHistoryService';
import logger from '../utils/logger';

class ChatHistoryController {
  // Get session history
  async getSessionHistory(req: Request, res: Response): Promise<void> {
    try {
      const { sessionId } = req.params;
      const messages = await chatHistoryService.getSessionHistory(sessionId);
      res.json({ success: true, messages });
    } catch (error) {
      logger.error('Get session history error:', error);
      res.status(500).json({ success: false, error: 'Failed to get session history' });
    }
  }

  // Get customer chat history
  async getCustomerHistory(req: Request, res: Response): Promise<void> {
    try {
      const customerId = parseInt(req.params.customerId);
      const limit = parseInt(req.query.limit as string) || 50;
      
      const sessions = await chatHistoryService.getCustomerChatHistory(customerId, limit);
      res.json({ success: true, sessions });
    } catch (error) {
      logger.error('Get customer history error:', error);
      res.status(500).json({ success: false, error: 'Failed to get customer history' });
    }
  }

  // Get agent chat history
  async getAgentHistory(req: Request, res: Response): Promise<void> {
    try {
      const agentId = parseInt(req.params.agentId);
      const limit = parseInt(req.query.limit as string) || 50;
      
      const sessions = await chatHistoryService.getAgentChatHistory(agentId, limit);
      res.json({ success: true, sessions });
    } catch (error) {
      logger.error('Get agent history error:', error);
      res.status(500).json({ success: false, error: 'Failed to get agent history' });
    }
  }

  // Search messages
  async searchMessages(req: Request, res: Response): Promise<void> {
    try {
      const { q, userId, userType, limit } = req.query;
      
      if (!q) {
        res.status(400).json({ success: false, error: 'Query parameter required' });
        return;
      }

      const messages = await chatHistoryService.searchMessages(
        q as string,
        userId ? parseInt(userId as string) : undefined,
        userType as 'customer' | 'agent' | undefined,
        limit ? parseInt(limit as string) : 100
      );
      
      res.json({ success: true, messages });
    } catch (error) {
      logger.error('Search messages error:', error);
      res.status(500).json({ success: false, error: 'Failed to search messages' });
    }
  }

  // Get session details
  async getSessionDetails(req: Request, res: Response): Promise<void> {
    try {
      const { sessionId } = req.params;
      const details = await chatHistoryService.getSessionDetails(sessionId);
      
      if (!details) {
        res.status(404).json({ success: false, error: 'Session not found' });
        return;
      }
      
      res.json({ success: true, details });
    } catch (error) {
      logger.error('Get session details error:', error);
      res.status(500).json({ success: false, error: 'Failed to get session details' });
    }
  }
}

export default new ChatHistoryController();
