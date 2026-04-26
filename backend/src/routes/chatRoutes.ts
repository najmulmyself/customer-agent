import { Router } from 'express';
import chatController from '../controllers/chatController';
import { authenticateAgent } from '../middleware/auth';

const router = Router();

// GET /api/chat/history/:sessionId
router.get('/history/:sessionId', (req, res) => chatController.getHistory(req, res));

// POST /api/chat/end
router.post('/end', (req, res) => chatController.endChat(req, res));

// GET /api/chat/session/:sessionId
router.get('/session/:sessionId', (req, res) => chatController.getSession(req, res));

// POST /api/chat/mark-read
router.post('/mark-read', (req, res) => chatController.markAsRead(req, res));

// GET /api/chat/active (protected)
router.get('/active', authenticateAgent, (req, res) => chatController.getActiveSessions(req, res));

export default router;
