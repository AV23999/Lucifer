import Fastify, { FastifyInstance } from 'fastify';
import cors from '@fastify/cors';
import helmet from '@fastify/helmet';
import rateLimit from '@fastify/rate-limit';
import { Server } from 'socket.io';
import { createServer } from 'http';
import { Redis } from 'ioredis';
import { createAdapter } from '@socket.io/redis-adapter';
import { PrismaClient } from '@prisma/client';
import cron from 'node-cron';

import { config } from './config';
import { logger } from './utils/logger';
import { authRoutes } from './routes/auth/index';
import { keyRoutes } from './routes/keys/index';
import { userRoutes } from './routes/users/index';
import { conversationRoutes } from './routes/conversations/index';
import { messageRoutes } from './routes/messages/index';
import { paymentRoutes } from './routes/payments/index';
import { socketAuth } from './socket/middleware/socketAuth';
import { handlePresence } from './socket/handlers/presence.handler';
import { registerMessageHandlers } from './socket/handlers/message.handler';
import { deleteExpiredMessages } from './jobs/deleteExpiredMessages';
import type { ServerToClientEvents, ClientToServerEvents, InterServerEvents, SocketData } from '@lucifer/shared-types';

declare module 'fastify' {
  interface FastifyInstance {
    prisma: PrismaClient;
    redis: Redis;
  }
}

async function buildServer() {
  const prisma = new PrismaClient({ log: config.isDev ? ['query'] : ['error'] });
  const redis = new Redis(config.REDIS_URL);
  const redisSub = new Redis(config.REDIS_URL);

  const app: FastifyInstance = Fastify({ logger: false });
  app.decorate('prisma', prisma);
  app.decorate('redis', redis);

  await app.register(cors, {
    origin: config.isDev ? true : [config.FRONTEND_URL ?? ''],
    credentials: true,
  });

  await app.register(helmet, {
    contentSecurityPolicy: false,
  });

  await app.register(rateLimit, {
    global: true,
    max: 300,
    timeWindow: '1 minute',
    redis,
  });

  // Error handler
  app.setErrorHandler((error, request, reply) => {
    logger.error('Unhandled error', { error: error.message, path: request.url });
    if (error.statusCode) {
      return reply.status(error.statusCode).send({ error: error.message, statusCode: error.statusCode });
    }
    return reply.status(500).send({ error: 'Internal server error', statusCode: 500 });
  });

  // Routes
  await app.register(authRoutes, { prefix: '/api/v1/auth' });
  await app.register(keyRoutes, { prefix: '/api/v1/keys' });
  await app.register(userRoutes, { prefix: '/api/v1/users' });
  await app.register(conversationRoutes, { prefix: '/api/v1/conversations' });
  await app.register(messageRoutes, { prefix: '/api/v1/messages' });
  await app.register(paymentRoutes, { prefix: '/api/v1/payments' });

  app.get('/health', async () => ({ status: 'ok', timestamp: new Date().toISOString() }));

  // Socket.io
  const httpServer = createServer(app.server as any);
  const io = new Server<ClientToServerEvents, ServerToClientEvents, InterServerEvents, SocketData>(httpServer, {
    cors: { origin: config.isDev ? '*' : config.FRONTEND_URL, credentials: true },
    transports: ['websocket'],
  });

  io.adapter(createAdapter(redis, redisSub));
  io.use(socketAuth);

  io.on('connection', async (socket) => {
    const userId = socket.data.userId;
    logger.info('Socket connected', { userId });

    // Join user's conversation rooms
    const participants = await prisma.conversationParticipant.findMany({
      where: { userId, leftAt: null },
      select: { conversationId: true },
    });
    for (const p of participants) {
      await socket.join(p.conversationId);
    }

    await handlePresence(socket as any, io as any, redis);
    registerMessageHandlers(socket as any, io as any, prisma);

    // Notify OTPK count on connect
    const device = await prisma.device.findUnique({ where: { deviceId: socket.data.deviceId } });
    if (device) {
      const remaining = await prisma.oneTimePrekey.count({ where: { deviceId: device.id, usedAt: null } });
      if (remaining < 20) {
        socket.emit('keys:otpk_low', { remaining });
      }
    }
  });

  // Cron: delete expired messages every minute
  cron.schedule('* * * * *', () => deleteExpiredMessages(prisma));

  // Graceful shutdown
  const shutdown = async () => {
    logger.info('Shutting down...');
    await prisma.$disconnect();
    redis.disconnect();
    redisSub.disconnect();
    process.exit(0);
  };
  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);

  return { app, httpServer };
}

async function start() {
  const { app, httpServer } = await buildServer();
  httpServer.listen(config.PORT, '0.0.0.0', () => {
    logger.info(`Lucifer backend running on port ${config.PORT}`);
  });
}

start().catch(err => {
  console.error('Fatal startup error:', err);
  process.exit(1);
});
