import { Request, Response } from 'express';
import ratingService from '../services/ratingService';
import logger from '../utils/logger';

class RatingController {
  // Submit rating
  async submitRating(req: Request, res: Response): Promise<void> {
    try {
      const { sessionId, customerId, rating, feedback } = req.body;

      if (!sessionId || !customerId || !rating) {
        res.status(400).json({ 
          success: false, 
          error: 'Missing required fields: sessionId, customerId, rating' 
        });
        return;
      }

      // Check if customer can rate this session
      const canRate = await ratingService.canRateSession(sessionId, customerId);
      if (!canRate) {
        res.status(403).json({ 
          success: false, 
          error: 'Cannot rate this session' 
        });
        return;
      }

      const submittedRating = await ratingService.submitRating(
        sessionId,
        customerId,
        rating,
        feedback
      );

      res.json({ success: true, rating: submittedRating });
    } catch (error: any) {
      logger.error('Submit rating error:', error);
      res.status(500).json({ success: false, error: error.message || 'Failed to submit rating' });
    }
  }

  // Get rating for session
  async getSessionRating(req: Request, res: Response): Promise<void> {
    try {
      const { sessionId } = req.params;
      const rating = await ratingService.getRatingBySession(sessionId);
      
      if (!rating) {
        res.status(404).json({ success: false, error: 'Rating not found' });
        return;
      }
      
      res.json({ success: true, rating });
    } catch (error) {
      logger.error('Get session rating error:', error);
      res.status(500).json({ success: false, error: 'Failed to get rating' });
    }
  }

  // Get agent ratings
  async getAgentRatings(req: Request, res: Response): Promise<void> {
    try {
      const agentId = parseInt(req.params.agentId);
      const limit = parseInt(req.query.limit as string) || 50;
      
      const ratings = await ratingService.getAgentRatings(agentId, limit);
      res.json({ success: true, ratings });
    } catch (error) {
      logger.error('Get agent ratings error:', error);
      res.status(500).json({ success: false, error: 'Failed to get ratings' });
    }
  }

  // Get agent rating statistics
  async getAgentRatingStats(req: Request, res: Response): Promise<void> {
    try {
      const agentId = parseInt(req.params.agentId);
      const stats = await ratingService.getAgentRatingStats(agentId);
      res.json({ success: true, stats });
    } catch (error) {
      logger.error('Get agent rating stats error:', error);
      res.status(500).json({ success: false, error: 'Failed to get rating stats' });
    }
  }
}

export default new RatingController();
