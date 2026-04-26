import { Router } from 'express';
import ratingController from '../controllers/ratingController';

const router = Router();

// Submit rating
router.post('/submit', ratingController.submitRating);

// Get rating for session
router.get('/session/:sessionId', ratingController.getSessionRating);

// Get agent ratings
router.get('/agent/:agentId', ratingController.getAgentRatings);

// Get agent rating statistics
router.get('/agent/:agentId/stats', ratingController.getAgentRatingStats);

export default router;
