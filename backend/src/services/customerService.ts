import pool from '../config/database';
import redisClient, { isRedisAvailable } from '../config/redis';
import { Customer, ChatSession } from '../types/models';
import { v4 as uuidv4 } from 'uuid';
import logger from '../utils/logger';

// In-memory queue fallback when Redis is not available
let inMemoryQueue: Array<{ sessionId: string; customerId: number; timestamp: number }> = [];

export class CustomerService {
  // Customer joins queue
  async joinQueue(
    customerIdentifier: string,
    customerName: string,
    contactType: 'phone' | 'email'
  ): Promise<{ sessionId: string; position: number; customerId: number }> {
    try {
      // Find or create customer
      let customer = await this.findOrCreateCustomer(customerIdentifier, customerName, contactType);

      // Create chat session
      const sessionId = uuidv4();
      const sessionResult = await pool.query(
        `INSERT INTO chat_sessions (session_id, customer_id, status, created_at, updated_at)
         VALUES ($1, $2, 'waiting', NOW(), NOW())
         RETURNING *`,
        [sessionId, customer.id]
      );

      // Add to queue (Redis or in-memory)
      const queuePosition = await this.addToQueue(sessionId, customer.id);

      logger.info(`Customer joined queue: ${customerName} (Position: ${queuePosition})`);

      return {
        sessionId,
        position: queuePosition,
        customerId: customer.id,
      };
    } catch (error) {
      logger.error('Customer join queue error:', error);
      throw error;
    }
  }

  // Find or create customer
  private async findOrCreateCustomer(
    identifier: string,
    name: string,
    contactType: 'phone' | 'email'
  ): Promise<Customer> {
    try {
      // Check if customer exists
      let result = await pool.query(
        'SELECT * FROM customers WHERE customer_identifier = $1',
        [identifier]
      );

      if (result.rows.length > 0) {
        // Update last seen
        await pool.query(
          'UPDATE customers SET last_seen = NOW(), customer_name = $1 WHERE id = $2',
          [name, result.rows[0].id]
        );
        return result.rows[0];
      }

      // Create new customer
      result = await pool.query(
        `INSERT INTO customers (customer_identifier, customer_name, contact_type, first_seen, last_seen, total_chats)
         VALUES ($1, $2, $3, NOW(), NOW(), 0)
         RETURNING *`,
        [identifier, name, contactType]
      );

      return result.rows[0];
    } catch (error) {
      logger.error('Find or create customer error:', error);
      throw error;
    }
  }

  // Add to queue (Redis or in-memory)
  private async addToQueue(sessionId: string, customerId: number): Promise<number> {
    const timestamp = Date.now();
    
    if (isRedisAvailable()) {
      try {
        // Use Redis
        await redisClient.zAdd('queue:waiting', {
          score: timestamp,
          value: sessionId,
        });

        const position = await redisClient.zRank('queue:waiting', sessionId);
        return (position ?? 0) + 1;
      } catch (error) {
        logger.error('Redis queue error, falling back to in-memory:', error);
      }
    }
    
    // Fallback to in-memory queue
    inMemoryQueue.push({ sessionId, customerId, timestamp });
    inMemoryQueue.sort((a, b) => a.timestamp - b.timestamp);
    const position = inMemoryQueue.findIndex(item => item.sessionId === sessionId);
    return position + 1;
  }

  // Get queue position
  async getQueuePosition(sessionId: string): Promise<number | null> {
    if (isRedisAvailable()) {
      try {
        const position = await redisClient.zRank('queue:waiting', sessionId);
        return position !== null ? position + 1 : null;
      } catch (error) {
        logger.error('Redis queue position error:', error);
      }
    }
    
    // Fallback to in-memory
    const position = inMemoryQueue.findIndex(item => item.sessionId === sessionId);
    return position >= 0 ? position + 1 : null;
  }

  // Get queue length
  async getQueueLength(): Promise<number> {
    if (isRedisAvailable()) {
      try {
        return await redisClient.zCard('queue:waiting');
      } catch (error) {
        logger.error('Redis queue length error:', error);
      }
    }
    
    // Fallback to in-memory
    return inMemoryQueue.length;
  }

  // Get all waiting customers
  async getWaitingCustomers(): Promise<any[]> {
    try {
      let sessionIds: string[] = [];
      
      if (isRedisAvailable()) {
        try {
          sessionIds = await redisClient.zRange('queue:waiting', 0, -1);
        } catch (error) {
          logger.error('Redis range error:', error);
        }
      }
      
      // Fallback to in-memory
      if (sessionIds.length === 0 && inMemoryQueue.length > 0) {
        sessionIds = inMemoryQueue.map(item => item.sessionId);
      }

      if (sessionIds.length === 0) {
        return [];
      }

      // Get customer details from database
      const result = await pool.query(
        `SELECT cs.session_id, cs.created_at, c.customer_name, c.customer_identifier, c.contact_type
         FROM chat_sessions cs
         INNER JOIN customers c ON cs.customer_id = c.id
         WHERE cs.session_id = ANY($1)
         ORDER BY cs.created_at ASC`,
        [sessionIds]
      );

      return result.rows.map((row, index) => ({
        ...row,
        position: index + 1,
        waitTime: Math.floor((Date.now() - new Date(row.created_at).getTime()) / 1000),
      }));
    } catch (error) {
      logger.error('Get waiting customers error:', error);
      throw error;
    }
  }

  // Remove from queue
  async removeFromQueue(sessionId: string): Promise<boolean> {
    if (isRedisAvailable()) {
      try {
        const removed = await redisClient.zRem('queue:waiting', sessionId);
        return removed > 0;
      } catch (error) {
        logger.error('Redis remove error:', error);
      }
    }
    
    // Fallback to in-memory
    const index = inMemoryQueue.findIndex(item => item.sessionId === sessionId);
    if (index >= 0) {
      inMemoryQueue.splice(index, 1);
      return true;
    }
    return false;
  }

  // Get customer by ID
  async getCustomerById(customerId: number): Promise<Customer | null> {
    try {
      const result = await pool.query(
        'SELECT * FROM customers WHERE id = $1',
        [customerId]
      );

      return result.rows.length > 0 ? result.rows[0] : null;
    } catch (error) {
      logger.error('Get customer error:', error);
      throw error;
    }
  }
}

export default new CustomerService();
