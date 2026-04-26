import { Router } from 'express';
import analyticsController from '../controllers/analyticsController';

const router = Router();

// Get agent stats (real-time)
router.get('/agent/:agentId/stats', analyticsController.getAgentStats);

// Get agent analytics for period
router.get('/agent/:agentId/analytics', analyticsController.getAgentAnalytics);

// Get agent ratings breakdown
router.get('/agent/:agentId/ratings', analyticsController.getAgentRatings);

// Get system-wide analytics
router.get('/system', analyticsController.getSystemAnalytics);

export default router;
