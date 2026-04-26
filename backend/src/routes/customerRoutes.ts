import { Router } from 'express';
import customerController from '../controllers/customerController';

const router = Router();

// POST /api/customer/join
router.post('/join', (req, res) => customerController.join(req, res));

// GET /api/customer/queue-status/:sessionId
router.get('/queue-status/:sessionId', (req, res) => customerController.getQueueStatus(req, res));

export default router;
