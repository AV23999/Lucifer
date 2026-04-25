import { FastifyRequest, FastifyReply } from 'fastify';
import { verifyAccessToken } from '../utils/jwt';
import { AuthError } from '../utils/errors';

declare module 'fastify' {
  interface FastifyRequest {
    userId: string;
    deviceId: string;
    isPremium: boolean;
  }
}

export async function authenticate(request: FastifyRequest, reply: FastifyReply) {
  const authHeader = request.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) {
    throw new AuthError('Missing authorization header');
  }
  const token = authHeader.slice(7);
  try {
    const payload = await verifyAccessToken(token);
    request.userId = payload.sub;
    request.deviceId = payload.deviceId;
    request.isPremium = payload.isPremium;
  } catch {
    throw new AuthError('Invalid or expired token');
  }
}

export async function requirePremium(request: FastifyRequest, reply: FastifyReply) {
  if (!request.isPremium) {
    reply.status(402).send({ error: 'Premium subscription required', statusCode: 402 });
  }
}
