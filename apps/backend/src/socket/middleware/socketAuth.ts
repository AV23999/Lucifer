import { Socket } from 'socket.io';
import { verifyAccessToken } from '../../utils/jwt';
import type { SocketData } from '@lucifer/shared-types';

export async function socketAuth(socket: Socket<any, any, any, SocketData>, next: (err?: Error) => void) {
  const token = socket.handshake.auth.token as string | undefined;
  if (!token) {
    return next(new Error('Authentication required'));
  }
  try {
    const payload = await verifyAccessToken(token);
    socket.data.userId = payload.sub;
    socket.data.deviceId = payload.deviceId;
    next();
  } catch {
    next(new Error('Invalid token'));
  }
}
