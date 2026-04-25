import { FastifyInstance } from 'fastify';
import { UserService } from '../../services/userService';
import { authenticate } from '../../middleware/authenticate';
import { AppError } from '../../utils/errors';

export async function userRoutes(app: FastifyInstance) {
  const userService = new UserService(app.prisma);

  app.get('/search', { preHandler: [authenticate] }, async (request, reply) => {
    try {
      const { q } = request.query as { q: string };
      if (!q || q.length < 2) return reply.send([]);
      const results = await userService.searchUsers(q, request.userId);
      return reply.send(results);
    } catch (err) {
      if (err instanceof AppError) return reply.status(err.statusCode).send({ error: err.message });
      throw err;
    }
  });

  app.get('/me', { preHandler: [authenticate] }, async (request, reply) => {
    try {
      const user = await app.prisma.user.findUnique({
        where: { id: request.userId },
        select: { id: true, username: true, displayName: true, avatarUrl: true, bio: true, isPremium: true, showLastSeen: true, createdAt: true },
      });
      return reply.send(user);
    } catch (err) {
      if (err instanceof AppError) return reply.status(err.statusCode).send({ error: err.message });
      throw err;
    }
  });

  app.patch('/me', { preHandler: [authenticate] }, async (request, reply) => {
    try {
      const updated = await userService.updateProfile(request.userId, request.body as any);
      return reply.send(updated);
    } catch (err) {
      if (err instanceof AppError) return reply.status(err.statusCode).send({ error: err.message });
      throw err;
    }
  });

  app.get('/:username', { preHandler: [authenticate] }, async (request, reply) => {
    try {
      const { username } = request.params as { username: string };
      const profile = await userService.getProfile(username, request.userId);
      return reply.send(profile);
    } catch (err) {
      if (err instanceof AppError) return reply.status(err.statusCode).send({ error: err.message });
      throw err;
    }
  });

  app.post('/:id/block', { preHandler: [authenticate] }, async (request, reply) => {
    const { id } = request.params as { id: string };
    await userService.blockUser(request.userId, id);
    return reply.send({ success: true });
  });

  app.delete('/:id/block', { preHandler: [authenticate] }, async (request, reply) => {
    const { id } = request.params as { id: string };
    await userService.unblockUser(request.userId, id);
    return reply.send({ success: true });
  });

  app.get('/me/devices', { preHandler: [authenticate] }, async (request, reply) => {
    const devices = await userService.getDevices(request.userId);
    return reply.send(devices);
  });

  app.delete('/me/devices/:deviceId', { preHandler: [authenticate] }, async (request, reply) => {
    try {
      const { deviceId } = request.params as { deviceId: string };
      await userService.revokeDevice(request.userId, deviceId);
      return reply.send({ success: true });
    } catch (err) {
      if (err instanceof AppError) return reply.status(err.statusCode).send({ error: err.message });
      throw err;
    }
  });
}
