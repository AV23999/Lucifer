export interface ServerToClientEvents {
  'message:new': (payload: {
    messageId: string;
    conversationId: string;
    senderId: string;
    senderDeviceId: string;
    ciphertext: string;
    messageType: string;
    createdAt: string;
    expiresAt?: string;
  }) => void;
  'message:delivered': (payload: { messageId: string; conversationId: string; deliveredAt: string }) => void;
  'message:read': (payload: { messageId: string; conversationId: string; readAt: string }) => void;
  'message:deleted': (payload: { messageId: string; conversationId: string; deletedAt: string }) => void;
  'typing:start': (payload: { conversationId: string; userId: string }) => void;
  'typing:stop': (payload: { conversationId: string; userId: string }) => void;
  'presence:update': (payload: { userId: string; status: 'online' | 'offline'; lastSeenAt?: string }) => void;
  'keys:otpk_low': (payload: { remaining: number }) => void;
  error: (payload: { code: string; message: string }) => void;
}

export interface ClientToServerEvents {
  'message:send': (
    payload: {
      conversationId: string;
      ciphertext: string;
      messageType: string;
      clientMessageId: string;
      expiresAt?: string;
    },
    ack: (response: { messageId: string; createdAt: string } | { error: string }) => void
  ) => void;
  'message:delivered': (payload: { messageId: string; conversationId: string }) => void;
  'message:read': (payload: { messageId: string; conversationId: string }) => void;
  'message:delete': (payload: { messageId: string; conversationId: string; deleteFor: 'self' | 'everyone' }) => void;
  'typing:start': (payload: { conversationId: string }) => void;
  'typing:stop': (payload: { conversationId: string }) => void;
}

export interface InterServerEvents {
  ping: () => void;
}

export interface SocketData {
  userId: string;
  deviceId: string;
}
