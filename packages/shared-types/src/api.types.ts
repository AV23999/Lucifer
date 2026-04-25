export interface User {
  id: string;
  username: string;
  displayName: string;
  avatarUrl?: string;
  bio?: string;
  isPremium: boolean;
  lastSeenAt?: string;
  showLastSeen: boolean;
  createdAt: string;
}

export interface Device {
  id: string;
  deviceId: string;
  deviceName?: string;
  platform: 'ios' | 'android';
  lastActiveAt: string;
}

export interface Conversation {
  id: string;
  type: 'direct' | 'group';
  name?: string;
  avatarUrl?: string;
  participants: ConversationParticipant[];
  lastMessageAt?: string;
  disappearingTimerSeconds?: number;
}

export interface ConversationParticipant {
  userId: string;
  username: string;
  displayName: string;
  avatarUrl?: string;
  role: 'admin' | 'member';
  joinedAt: string;
}

export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  ciphertext: string;
  messageType: 'text' | 'voice' | 'file' | 'image' | 'system';
  expiresAt?: string;
  deliveredAt?: string;
  readAt?: string;
  deletedAt?: string;
  createdAt: string;
}

export interface KeyBundle {
  userId: string;
  deviceId: string;
  identityKeyPub: string;
  signedPrekeyId: number;
  signedPrekeyPub: string;
  signedPrekeySig: string;
  oneTimePrekeyId?: number;
  oneTimePrekeyPub?: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

export interface RegisterRequest {
  username: string;
  email?: string;
  password: string;
  displayName: string;
  deviceId: string;
  deviceName?: string;
  platform: 'ios' | 'android';
  keyBundle: Omit<KeyBundle, 'userId' | 'deviceId'> & { oneTimePrekeys: Array<{ id: number; publicKey: string }> };
}

export interface LoginRequest {
  identifier: string;
  password: string;
  deviceId: string;
  totpCode?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  cursor?: string;
  hasMore: boolean;
}

export interface ApiError {
  error: string;
  statusCode: number;
}
