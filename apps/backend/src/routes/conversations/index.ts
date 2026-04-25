import { FastifyInstance } from 'fastify';
import { MessageService } from '../../services/messageService';
import { authenticate, requirePremium } from '../../middleware/authenticate';
import { AppError } from '../../utils/errors';

export async function conversationRoutes(app: FastifyInstance) {
  const messageService = new MessageService(app.prisma);

  app.get('/', { preHandler: [authenticate] }, async (request, reply) => {
    const conversations = await messageService.getConversations(request.userId);
    return reply.send(conversations);
  });

  app.post('/', { preHandler: [authenticate] }, async (request, reply) => {
    try {
      const conversation = await messageService.createConversation(request.userId, request.body as any);
      return reply.status(201).send(conversation);
    } catch (err) {
      if (err instanceof AppError) return reply.status(err.statusCode).send({ error: err.message });
      throw err;
    }
  });

  app.patch('/:id/timer', { preHandler: [authenticate, requirePremium] }, async (request, reply) => {
    try {
      const { id } = request.params as { id: string };
      const { timerSecs } = request.body as { timerSecs: number | null };
      await messageService.setDisappearingTimer(id, request.userId, timerSecs);
      return reply.send({ success: true });
    } catch (err) {
      if (err instanceof AppError) return reply.status(err.statusCode).send({ error: err.message });
      throw err;
    }
  });
}
