import { Request, Response } from 'express';
import analyticsService from '../services/analyticsService';
import logger from '../utils/logger';

class AnalyticsController {
  // Get agent stats
  async getAgentStats(req: Request, res: Response): Promise<void> {
    try {
      const agentId = parseInt(req.params.agentId);
      const stats = await analyticsService.getAgentStats(agentId);
      res.json({ success: true, stats });
    } catch (error) {
      logger.error('Get agent stats error:', error);
      res.status(500).json({ success: false, error: 'Failed to get agent stats' });
    }
  }

  // Get agent analytics for period
  async getAgentAnalytics(req: Request, res: Response): Promise<void> {
    try {
      const agentId = parseInt(req.params.agentId);
      const period = (req.query.period as 'today' | 'week' | 'month') || 'today';
      
      const analytics = await analyticsService.getAgentAnalytics(agentId, period);
      res.json({ success: true, analytics, period });
    } catch (error) {
      logger.error('Get agent analytics error:', error);
      res.status(500).json({ success: false, error: 'Failed to get agent analytics' });
    }
  }

  // Get agent ratings
  async getAgentRatings(req: Request, res: Response): Promise<void> {
    try {
      const agentId = parseInt(req.params.agentId);
      const ratings = await analyticsService.getAgentRatings(agentId);
      res.json({ success: true, ratings });
    } catch (error) {
      logger.error('Get agent ratings error:', error);
      res.status(500).json({ success: false, error: 'Failed to get agent ratings' });
    }
  }

  // Get system analytics
  async getSystemAnalytics(req: Request, res: Response): Promise<void> {
    try {
      const period = (req.query.period as 'today' | 'week' | 'month') || 'today';
      const analytics = await analyticsService.getSystemAnalytics(period);
      res.json({ success: true, analytics, period });
    } catch (error) {
      logger.error('Get system analytics error:', error);
      res.status(500).json({ success: false, error: 'Failed to get system analytics' });
    }
  }
}

export default new AnalyticsController();
