import { Server, Socket } from 'socket.io';
import { Redis } from 'ioredis';
import type { SocketData, ServerToClientEvents, ClientToServerEvents } from '@lucifer/shared-types';

const ONLINE_TTL = 35; // seconds — client sends heartbeat every 30s

export async function handlePresence(
  socket: Socket<ClientToServerEvents, ServerToClientEvents, any, SocketData>,
  io: Server,
  redis: Redis
) {
  const userId = socket.data.userId;
  const onlineKey = `presence:${userId}`;

  await redis.setex(onlineKey, ONLINE_TTL, '1');
  socket.broadcast.emit('presence:update', { userId, status: 'online' });

  const heartbeat = setInterval(async () => {
    await redis.expire(onlineKey, ONLINE_TTL);
  }, 30_000);

  socket.on('disconnect', async () => {
    clearInterval(heartbeat);
    await redis.del(onlineKey);
    socket.broadcast.emit('presence:update', {
      userId,
      status: 'offline',
      lastSeenAt: new Date().toISOString(),
    });
  });
}

export async function isUserOnline(userId: string, redis: Redis): Promise<boolean> {
  const val = await redis.get(`presence:${userId}`);
  return val !== null;
}
