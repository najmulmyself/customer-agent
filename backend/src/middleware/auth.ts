import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import logger from '../utils/logger';

const JWT_SECRET = process.env.JWT_SECRET || 'default_secret_key_change_in_production';

export interface AuthRequest extends Request {
  agentId?: number;
  agentCode?: string;
  agentName?: string;
}

export const authenticateAgent = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'No token provided' });
    }

    const token = authHeader.substring(7); // Remove 'Bearer '

    try {
      const decoded = jwt.verify(token, JWT_SECRET) as any;

      (req as any).agentId = decoded.agentId;
      (req as any).agentCode = decoded.agentCode;
      (req as any).agentName = decoded.agentName;

      next();
    } catch (error) {
      logger.warn('Invalid token attempt');
      return res.status(401).json({ error: 'Invalid token' });
    }
  } catch (error) {
    logger.error('Auth middleware error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};
