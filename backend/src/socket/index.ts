import { Server, Socket } from 'socket.io';
import jwt from 'jsonwebtoken';
import chatService from '../services/chatService';
import customerService from '../services/customerService';
import agentService from '../services/agentService';
import logger from '../utils/logger';

const JWT_SECRET = process.env.JWT_SECRET || 'default_secret_key_change_in_production';

// Store connected users
const connectedAgents = new Map<number, string>(); // agentId -> socketId
const connectedCustomers = new Map<string, string>(); // sessionId -> socketId

export const setupSocketIO = (io: Server) => {
  // Optional middleware for authentication
  io.use((socket, next) => {
    const token = socket.handshake.auth.token;
    const sessionId = socket.handshake.auth.sessionId;
    const userType = socket.handshake.auth.userType; // 'agent' or 'customer'

    if (userType === 'agent' && token) {
      try {
        const decoded = jwt.verify(token, JWT_SECRET) as any;
        (socket as any).agentId = decoded.agentId;
        (socket as any).agentName = decoded.agentName;
        (socket as any).userType = 'agent';
      } catch (error) {
        logger.warn('Agent authentication failed, continuing without auth');
      }
    } else if (userType === 'customer' && sessionId) {
      (socket as any).sessionId = sessionId;
      (socket as any).userType = 'customer';
    }
    
    // Allow connection even without proper auth (for broadcast events)
    next();
  });

  io.on('connection', (socket: Socket) => {
    const userType = (socket as any).userType;
    const agentId = (socket as any).agentId;
    const sessionId = (socket as any).sessionId;

    logger.info(`${userType} connected: ${agentId || sessionId} (socket: ${socket.id})`);

    // Store connection
    if (userType === 'agent' && agentId) {
      connectedAgents.set(agentId, socket.id);
      socket.emit('connected', { type: 'agent', agentId });
    } else if (userType === 'customer' && sessionId) {
      connectedCustomers.set(sessionId, socket.id);
      socket.emit('connected', { type: 'customer', sessionId });
    }

    // Handle messages
    socket.on('message:send', async (data) => {
      try {
        const { sessionId: msgSessionId, message, senderType, senderId } = data;

        // Save message to database
        const savedMessage = await chatService.saveMessage(
          msgSessionId,
          senderType,
          senderId,
          message,
          'text'
        );

        // Send to recipient
        if (senderType === 'customer') {
          const session = await chatService.getChatSession(msgSessionId);
          if (session && session.agent_id) {
            const agentSocketId = connectedAgents.get(session.agent_id);
            if (agentSocketId) {
              io.to(agentSocketId).emit('message:new', {
                ...savedMessage,
                sessionId: msgSessionId,
              });
            }
          }
        } else if (senderType === 'agent') {
          const customerSocketId = connectedCustomers.get(msgSessionId);
          if (customerSocketId) {
            io.to(customerSocketId).emit('message:new', {
              ...savedMessage,
              sessionId: msgSessionId,
            });
          }
        }

        socket.emit('message:sent', { messageId: savedMessage.message_id });
      } catch (error) {
        logger.error('Message send error:', error);
        socket.emit('message:error', { error: 'Failed to send message' });
      }
    });

    // Handle typing indicators
    socket.on('typing:start', async (data) => {
      const { sessionId: typingSessionId, senderType } = data;

      if (senderType === 'customer') {
        const session = await chatService.getChatSession(typingSessionId);
        if (session && session.agent_id) {
          const agentSocketId = connectedAgents.get(session.agent_id);
          if (agentSocketId) {
            io.to(agentSocketId).emit('typing:indicator', {
              sessionId: typingSessionId,
              isTyping: true,
              senderType: 'customer',
            });
          }
        }
      } else if (senderType === 'agent') {
        const customerSocketId = connectedCustomers.get(typingSessionId);
        if (customerSocketId) {
          io.to(customerSocketId).emit('typing:indicator', {
            sessionId: typingSessionId,
            isTyping: true,
            senderType: 'agent',
          });
        }
      }
    });

    socket.on('typing:stop', async (data) => {
      const { sessionId: typingSessionId, senderType } = data;

      if (senderType === 'customer') {
        const session = await chatService.getChatSession(typingSessionId);
        if (session && session.agent_id) {
          const agentSocketId = connectedAgents.get(session.agent_id);
          if (agentSocketId) {
            io.to(agentSocketId).emit('typing:indicator', {
              sessionId: typingSessionId,
              isTyping: false,
              senderType: 'customer',
            });
          }
        }
      } else if (senderType === 'agent') {
        const customerSocketId = connectedCustomers.get(typingSessionId);
        if (customerSocketId) {
          io.to(customerSocketId).emit('typing:indicator', {
            sessionId: typingSessionId,
            isTyping: false,
            senderType: 'agent',
          });
        }
      }
    });

    // Handle queue updates (broadcast to all agents)
    socket.on('queue:update', async () => {
      try {
        const waitingCustomers = await customerService.getWaitingCustomers();
        const queueLength = await customerService.getQueueLength();

        connectedAgents.forEach((socketId) => {
          io.to(socketId).emit('queue:updated', {
            waitingCustomers,
            queueLength,
          });
        });
      } catch (error) {
        logger.error('Queue update error:', error);
      }
    });

    // Handle chat accepted
    socket.on('chat:accepted', async (data) => {
      const { sessionId: acceptedSessionId } = data;

      const customerSocketId = connectedCustomers.get(acceptedSessionId);
      if (customerSocketId) {
        io.to(customerSocketId).emit('chat:accepted', {
          sessionId: acceptedSessionId,
          message: 'An agent has accepted your chat',
        });
      }
    });

    // Handle chat ended
    socket.on('chat:end', async (data) => {
      const { sessionId: endedSessionId, endedBy } = data;

      try {
        const session = await chatService.getChatSession(endedSessionId);
        
        // End session if not already ended
        if (session && session.status === 'active') {
          await chatService.endChatSession(endedSessionId, endedBy);
        }
        
        // Notify both agent and customer
        if (session && session.agent_id) {
          const agentSocketId = connectedAgents.get(session.agent_id);
          if (agentSocketId && endedBy !== 'agent') {
            io.to(agentSocketId).emit('chat:ended', {
              sessionId: endedSessionId,
              endedBy,
            });
          }

          // Update agent status if ended by customer
          if (endedBy === 'customer') {
            await agentService.updateStatus(session.agent_id, 'online');
            await agentService.updateCurrentChat(session.agent_id, null);
          }
        }

        const customerSocketId = connectedCustomers.get(endedSessionId);
        if (customerSocketId && endedBy !== 'customer') {
          io.to(customerSocketId).emit('chat:ended', {
            sessionId: endedSessionId,
            endedBy,
          });
        }

        logger.info(`Chat ended: ${endedSessionId} by ${endedBy}`);
      } catch (error) {
        logger.error('Chat end error:', error);
      }
    });

    // Handle disconnection
    socket.on('disconnect', () => {
      logger.info(`${userType} disconnected: ${agentId || sessionId}`);

      if (userType === 'agent' && agentId) {
        connectedAgents.delete(agentId);
      } else if (userType === 'customer' && sessionId) {
        connectedCustomers.delete(sessionId);
      }
    });
  });

  logger.info('✅ Socket.IO handlers configured');
};

