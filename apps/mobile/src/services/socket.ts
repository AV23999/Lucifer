import { io, Socket } from 'socket.io-client';
import * as SecureStore from 'expo-secure-store';
import type { ServerToClientEvents, ClientToServerEvents } from '@lucifer/shared-types';

// @ts-ignore
const SOCKET_URL: string = (typeof process !== 'undefined' ? (process as any).env?.EXPO_PUBLIC_SOCKET_URL : undefined) ?? 'http://localhost:3000';

let socket: Socket<ServerToClientEvents, ClientToServerEvents> | null = null;

export async function connectSocket(): Promise<Socket<ServerToClientEvents, ClientToServerEvents>> {
  if (socket?.connected) return socket;

  const token = await SecureStore.getItemAsync('lucifer_access_token');
  if (!token) throw new Error('No access token for socket connection');

  socket = io(SOCKET_URL, {
    auth: { token },
    transports: ['websocket'],
    reconnectionAttempts: 10,
    reconnectionDelay: 1000,
    reconnectionDelayMax: 10000,
  });

  return socket;
}

export function disconnectSocket() {
  socket?.disconnect();
  socket = null;
}

export function getSocket(): Socket<ServerToClientEvents, ClientToServerEvents> | null {
  return socket;
}
