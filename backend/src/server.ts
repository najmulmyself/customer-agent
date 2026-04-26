import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { createServer } from 'http';
import { Server } from 'socket.io';
import { setupSocketIO } from './socket';
import { errorHandler } from './middleware/errorHandler';
import logger from './utils/logger';

// Import routes
import agentRoutes from './routes/agentRoutes';
import customerRoutes from './routes/customerRoutes';
import chatRoutes from './routes/chatRoutes';
import chatHistoryRoutes from './routes/chatHistoryRoutes';
import analyticsRoutes from './routes/analyticsRoutes';
import fileRoutes from './routes/fileRoutes';
import ratingRoutes from './routes/ratingRoutes';

const app = express();
const httpServer = createServer(app);

// Socket.IO setup
const io = new Server(httpServer, {
  cors: {
    origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
    methods: ['GET', 'POST'],
    credentials: true,
  },
});

// Middleware
app.use(helmet());
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
  credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Make io instance available to routes
app.set('io', io);

// Serve uploaded files
app.use('/uploads', express.static('uploads'));

// Request logging
app.use((req, res, next) => {
  logger.info(`${req.method} ${req.path}`, {
    ip: req.ip,
    userAgent: req.get('user-agent'),
  });
  next();
});

// Health check
app.get('/health', (req, res) => {
  res.json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
});

// API Routes
app.use('/api/agent', agentRoutes);
app.use('/api/customer', customerRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/history', chatHistoryRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/files', fileRoutes);
app.use('/api/ratings', ratingRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Not found' });
});

// Error handler
app.use(errorHandler);

// Setup Socket.IO handlers
setupSocketIO(io);

// Start server
const PORT = process.env.PORT || 3001;
const HOST = process.env.HOST || 'localhost';

httpServer.listen(PORT, () => {
  logger.info(`🚀 Gold Kinen Chat Server started`);
  logger.info(`📡 Server running on http://${HOST}:${PORT}`);
  logger.info(`🔌 WebSocket ready on ws://${HOST}:${PORT}`);
  logger.info(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  logger.info('SIGTERM signal received: closing HTTP server');
  httpServer.close(() => {
    logger.info('HTTP server closed');
    process.exit(0);
  });
});

// Export IO instance getter
export const getIO = () => io;

export { app, io };
