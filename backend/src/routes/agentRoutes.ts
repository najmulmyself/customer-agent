import { Router } from 'express';
import agentController from '../controllers/agentController';
import { authenticateAgent } from '../middleware/auth';

const router = Router();

// POST /api/agent/login (public)
router.post('/login', (req, res) => agentController.login(req, res));

// POST /api/agent/logout (protected)
router.post('/logout', authenticateAgent, (req, res) => agentController.logout(req, res));

// GET /api/agent/dashboard (protected)
router.get('/dashboard', authenticateAgent, (req, res) => agentController.getDashboard(req, res));

// POST /api/agent/accept-customer (protected)
router.post('/accept-customer', authenticateAgent, (req, res) => agentController.acceptCustomer(req, res));

// POST /api/agent/end-session (protected)
router.post('/end-session', authenticateAgent, (req, res) => agentController.endSession(req, res));

export default router;
