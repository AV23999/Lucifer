import { Server, Socket } from 'socket.io';
import { PrismaClient } from '@prisma/client';
import { MessageService } from '../../services/messageService';
import { logger } from '../../utils/logger';
import type { SocketData, ServerToClientEvents, ClientToServerEvents } from '@lucifer/shared-types';

export function registerMessageHandlers(
  socket: Socket<ClientToServerEvents, ServerToClientEvents, any, SocketData>,
  io: Server,
  prisma: PrismaClient
) {
  const messageService = new MessageService(prisma);

  socket.on('message:send', async (payload, ack) => {
    try {
      const { conversationId, ciphertext, messageType, clientMessageId, expiresAt } = payload;

      const message = await messageService.storeMessage({
        conversationId,
        senderId: socket.data.userId,
        senderDeviceId: socket.data.deviceId,
        ciphertext,
        messageType,
        expiresAt: expiresAt ? new Date(expiresAt) : undefined,
      });

      const outgoing = {
        messageId: message.id,
        conversationId,
        senderId: socket.data.userId,
        senderDeviceId: socket.data.deviceId,
        ciphertext,
        messageType,
        createdAt: message.createdAt.toISOString(),
        expiresAt: message.expiresAt?.toISOString(),
      };

      // Relay to all members of the conversation room (except sender)
      socket.to(conversationId).emit('message:new', outgoing);

      ack({ messageId: message.id, createdAt: message.createdAt.toISOString() });
    } catch (err) {
      logger.error('Failed to send message', { err: String(err) });
      ack({ error: 'Failed to send message' });
    }
  });

  socket.on('message:delivered', async ({ messageId, conversationId }) => {
    socket.to(conversationId).emit('message:delivered', {
      messageId,
      conversationId,
      deliveredAt: new Date().toISOString(),
    });
  });

  socket.on('message:read', async ({ messageId, conversationId }) => {
    socket.to(conversationId).emit('message:read', {
      messageId,
      conversationId,
      readAt: new Date().toISOString(),
    });
  });

  socket.on('message:delete', async ({ messageId, conversationId, deleteFor }) => {
    try {
      await messageService.deleteMessage(messageId, socket.data.userId, deleteFor);
      socket.to(conversationId).emit('message:deleted', {
        messageId,
        conversationId,
        deletedAt: new Date().toISOString(),
      });
    } catch (err) {
      logger.error('Failed to delete message', { err: String(err) });
    }
  });

  socket.on('typing:start', ({ conversationId }) => {
    socket.to(conversationId).emit('typing:start', { conversationId, userId: socket.data.userId });
  });

  socket.on('typing:stop', ({ conversationId }) => {
    socket.to(conversationId).emit('typing:stop', { conversationId, userId: socket.data.userId });
  });
}
