import { Request, Response } from 'express';
import customerService from '../services/customerService';
import logger from '../utils/logger';

export class CustomerController {
  // POST /api/customer/join
  async join(req: Request, res: Response) {
    try {
      const { customerIdentifier, customerName, contactType } = req.body;

      if (!customerIdentifier || !customerName || !contactType) {
        return res.status(400).json({
          error: 'Customer identifier, name, and contact type are required',
        });
      }

      if (!['phone', 'email'].includes(contactType)) {
        return res.status(400).json({
          error: 'Contact type must be either "phone" or "email"',
        });
      }

      const result = await customerService.joinQueue(
        customerIdentifier,
        customerName,
        contactType
      );

      res.json({
        success: true,
        sessionId: result.sessionId,
        customerId: result.customerId,
        position: result.position,
        message: 'Successfully joined the queue',
      });
    } catch (error) {
      logger.error('Customer join controller error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  // GET /api/customer/queue-status/:sessionId
  async getQueueStatus(req: Request, res: Response) {
    try {
      const { sessionId } = req.params;

      // First check if session exists in chat_sessions
      const chatService = require('../services/chatService').default;
      const chatSession = await chatService.getChatSession(sessionId);

      if (!chatSession) {
        return res.status(404).json({
          error: 'Session not found',
        });
      }

      // If session is active, customer has been accepted
      if (chatSession.status === 'active') {
        return res.json({
          success: true,
          status: 'active',
          message: 'Chat session is active',
          sessionId,
        });
      }

      // If session is ended
      if (chatSession.status === 'ended') {
        return res.json({
          success: true,
          status: 'ended',
          message: 'Chat session has ended',
          sessionId,
        });
      }

      // If still waiting, check position in queue
      const position = await customerService.getQueuePosition(sessionId);

      if (position === null) {
        // Session exists but not in queue - might be being processed
        return res.json({
          success: true,
          status: 'processing',
          message: 'Your request is being processed',
        });
      }

      const queueLength = await customerService.getQueueLength();

      res.json({
        success: true,
        status: 'waiting',
        position,
        queueLength,
        estimatedWaitMinutes: Math.ceil((position * 5) / Math.max(1, 3)), // Rough estimate
      });
    } catch (error) {
      logger.error('Get queue status controller error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }
}

export default new CustomerController();
