import { FastifyInstance } from 'fastify';
import { PrismaClient } from '@prisma/client';
import { AuthService } from '../../services/authService';
import { authenticate } from '../../middleware/authenticate';
import { AppError } from '../../utils/errors';

export async function authRoutes(app: FastifyInstance) {
  const prisma = app.prisma;
  const authService = new AuthService(prisma, app.redis);

  app.post('/register', async (request, reply) => {
    try {
      const result = await authService.register(request.body as any);
      return reply.status(201).send({
        user: {
          id: result.user.id,
          username: result.user.username,
          displayName: result.user.displayName,
          isPremium: result.user.isPremium,
          createdAt: result.user.createdAt,
        },
        tokens: result.tokens,
      });
    } catch (err) {
      if (err instanceof AppError) {
        return reply.status(err.statusCode).send({ error: err.message, statusCode: err.statusCode });
      }
      throw err;
    }
  });

  app.post('/login', async (request, reply) => {
    try {
      const result = await authService.login(request.body as any);
      return reply.send({
        user: {
          id: result.user.id,
          username: result.user.username,
          displayName: result.user.displayName,
          isPremium: result.user.isPremium,
        },
        tokens: result.tokens,
      });
    } catch (err) {
      if (err instanceof AppError) {
        return reply.status(err.statusCode).send({ error: err.message, statusCode: err.statusCode });
      }
      throw err;
    }
  });

  app.post('/refresh', async (request, reply) => {
    try {
      const { refreshToken } = request.body as { refreshToken: string };
      const result = await authService.refreshTokens(refreshToken);
      return reply.send(result.tokens);
    } catch (err) {
      if (err instanceof AppError) {
        return reply.status(err.statusCode).send({ error: err.message, statusCode: err.statusCode });
      }
      throw err;
    }
  });

  app.post('/logout', { preHandler: [authenticate] }, async (request, reply) => {
    try {
      const { refreshToken } = request.body as { refreshToken: string };
      await authService.logout(refreshToken);
      return reply.send({ success: true });
    } catch (err) {
      if (err instanceof AppError) {
        return reply.status(err.statusCode).send({ error: err.message, statusCode: err.statusCode });
      }
      throw err;
    }
  });
}
