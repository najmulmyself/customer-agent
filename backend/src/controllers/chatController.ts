import { Request, Response } from 'express';
import chatService from '../services/chatService';
import logger from '../utils/logger';

export class ChatController {
  // GET /api/chat/history/:sessionId
  async getHistory(req: Request, res: Response) {
    try {
      const { sessionId } = req.params;
      const limit = parseInt(req.query.limit as string) || 100;

      const messages = await chatService.getChatHistory(sessionId, limit);
      const unreadCount = await chatService.getUnreadCount(sessionId, 'agent'); // Assuming agent is viewing

      res.json({
        success: true,
        messages,
        unreadCount,
      });
    } catch (error) {
      logger.error('Get chat history controller error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  // POST /api/chat/end
  async endChat(req: Request, res: Response) {
    try {
      const { sessionId, endedBy } = req.body;

      if (!sessionId || !endedBy) {
        return res.status(400).json({ error: 'Session ID and endedBy are required' });
      }

      if (!['customer', 'agent', 'system'].includes(endedBy)) {
        return res.status(400).json({ error: 'Invalid endedBy value' });
      }

      const ended = await chatService.endChatSession(sessionId, endedBy);

      if (!ended) {
        return res.status(404).json({ error: 'Active chat session not found' });
      }

      res.json({
        success: true,
        message: 'Chat session ended successfully',
      });
    } catch (error) {
      logger.error('End chat controller error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  // GET /api/chat/session/:sessionId
  async getSession(req: Request, res: Response) {
    try {
      const { sessionId } = req.params;

      const session = await chatService.getChatSessionDetails(sessionId);

      if (!session) {
        return res.status(404).json({ error: 'Chat session not found' });
      }

      res.json({
        success: true,
        session,
      });
    } catch (error) {
      logger.error('Get chat session controller error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  // POST /api/chat/mark-read
  async markAsRead(req: Request, res: Response) {
    try {
      const { sessionId, readerType } = req.body;

      if (!sessionId || !readerType) {
        return res.status(400).json({ error: 'Session ID and reader type are required' });
      }

      if (!['customer', 'agent'].includes(readerType)) {
        return res.status(400).json({ error: 'Invalid reader type' });
      }

      const count = await chatService.markMessagesAsRead(sessionId, readerType);

      res.json({
        success: true,
        markedCount: count,
      });
    } catch (error) {
      logger.error('Mark as read controller error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  // GET /api/chat/active
  async getActiveSessions(req: Request, res: Response) {
    try {
      const sessions = await chatService.getActiveSessions();

      res.json({
        success: true,
        sessions,
        count: sessions.length,
      });
    } catch (error) {
      logger.error('Get active sessions controller error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }
}

export default new ChatController();
