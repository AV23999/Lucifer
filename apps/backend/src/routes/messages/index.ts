import { FastifyInstance } from 'fastify';
import { MessageService } from '../../services/messageService';
import { authenticate } from '../../middleware/authenticate';
import { AppError } from '../../utils/errors';

export async function messageRoutes(app: FastifyInstance) {
  const messageService = new MessageService(app.prisma);

  app.get('/:conversationId', { preHandler: [authenticate] }, async (request, reply) => {
    try {
      const { conversationId } = request.params as { conversationId: string };
      const { cursor, limit } = request.query as { cursor?: string; limit?: string };
      const result = await messageService.getMessages(
        conversationId,
        request.userId,
        cursor,
        limit ? parseInt(limit) : 50
      );
      return reply.send(result);
    } catch (err) {
      if (err instanceof AppError) return reply.status(err.statusCode).send({ error: err.message });
      throw err;
    }
  });

  app.delete('/:messageId', { preHandler: [authenticate] }, async (request, reply) => {
    try {
      const { messageId } = request.params as { messageId: string };
      const { deleteFor } = request.query as { deleteFor?: 'self' | 'everyone' };
      await messageService.deleteMessage(messageId, request.userId, deleteFor ?? 'self');
      return reply.send({ success: true });
    } catch (err) {
      if (err instanceof AppError) return reply.status(err.statusCode).send({ error: err.message });
      throw err;
    }
  });
}
