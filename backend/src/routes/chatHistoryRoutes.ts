import { Router } from 'express';
import chatHistoryController from '../controllers/chatHistoryController';

const router = Router();

// Get session history with messages
router.get('/session/:sessionId', chatHistoryController.getSessionHistory);

// Get session details
router.get('/session/:sessionId/details', chatHistoryController.getSessionDetails);

// Get customer's chat history
router.get('/customer/:customerId', chatHistoryController.getCustomerHistory);

// Get agent's chat history
router.get('/agent/:agentId', chatHistoryController.getAgentHistory);

// Search messages
router.get('/search', chatHistoryController.searchMessages);

export default router;
