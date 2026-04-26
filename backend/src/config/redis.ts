import { createClient } from 'redis';
import logger from '../utils/logger';

const redisClient = createClient({
  socket: {
    host: process.env.REDIS_HOST || 'localhost',
    port: parseInt(process.env.REDIS_PORT || '6379'),
  },
  password: process.env.REDIS_PASSWORD || undefined,
});

let isRedisConnected = false;

redisClient.on('connect', () => {
  isRedisConnected = true;
  logger.info('✅ Redis connected');
});

redisClient.on('error', (err) => {
  isRedisConnected = false;
  logger.warn('⚠️  Redis connection error (running without Redis):', err.message);
});

// Connect to Redis (but don't crash if it fails)
(async () => {
  try {
    await redisClient.connect();
  } catch (error) {
    logger.warn('⚠️  Redis not available. Queue will use in-memory storage (not recommended for production)');
  }
})();

export const isRedisAvailable = () => isRedisConnected;

export default redisClient;
