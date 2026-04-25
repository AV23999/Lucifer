import { PrismaClient } from '@prisma/client';
import { NotFoundError, ForbiddenError } from '../utils/errors';

export class MessageService {
  constructor(private prisma: PrismaClient) {}

  async getConversations(userId: string) {
    const participants = await this.prisma.conversationParticipant.findMany({
      where: { userId, leftAt: null },
      include: {
        conversation: {
          include: {
            participants: {
              where: { leftAt: null },
              include: {
                user: {
                  select: { id: true, username: true, displayName: true, avatarUrl: true },
                },
              },
            },
            messages: {
              orderBy: { createdAt: 'desc' },
              take: 1,
              select: { id: true, ciphertext: true, messageType: true, createdAt: true, senderId: true, deletedAt: true },
            },
          },
        },
      },
      orderBy: { conversation: { lastMessageAt: 'desc' } },
    });

    return participants.map(p => ({
      ...p.conversation,
      disappearingTimerSecs: p.disappearingTimerSecs,
      mutedUntil: p.mutedUntil,
    }));
  }

  async createConversation(userId: string, data: { type: 'direct' | 'group'; participantIds: string[]; name?: string }) {
    const { type, participantIds, name } = data;
    const allParticipants = [...new Set([userId, ...participantIds])];

    if (type === 'direct' && allParticipants.length !== 2) {
      throw new Error('Direct conversations require exactly 2 participants');
    }

    // Check if direct conversation already exists
    if (type === 'direct') {
      const existing = await this.prisma.conversation.findFirst({
        where: {
          type: 'direct',
          participants: {
            every: { userId: { in: allParticipants } },
          },
        },
        include: { participants: { include: { user: { select: { id: true, username: true, displayName: true, avatarUrl: true } } } } },
      });
      if (existing) return existing;
    }

    return this.prisma.conversation.create({
      data: {
        type,
        name,
        createdById: userId,
        participants: {
          create: allParticipants.map(uid => ({
            userId: uid,
            role: uid === userId ? 'admin' : 'member',
          })),
        },
      },
      include: {
        participants: {
          include: {
            user: { select: { id: true, username: true, displayName: true, avatarUrl: true } },
          },
        },
      },
    });
  }

  async getMessages(conversationId: string, userId: string, cursor?: string, limit = 50) {
    // Verify participant
    const participant = await this.prisma.conversationParticipant.findFirst({
      where: { conversationId, userId, leftAt: null },
    });
    if (!participant) throw new ForbiddenError('Not a participant');

    const messages = await this.prisma.message.findMany({
      where: {
        conversationId,
        deletedAt: null,
        ...(cursor ? { createdAt: { lt: new Date(cursor) } } : {}),
      },
      orderBy: { createdAt: 'desc' },
      take: limit + 1,
      select: {
        id: true,
        conversationId: true,
        senderId: true,
        senderDeviceId: true,
        ciphertext: true,
        messageType: true,
        expiresAt: true,
        createdAt: true,
      },
    });

    const hasMore = messages.length > limit;
    const data = messages.slice(0, limit);

    return {
      data: data.map(m => ({ ...m, ciphertext: m.ciphertext.toString('base64') })),
      cursor: data.length ? data[data.length - 1].createdAt.toISOString() : undefined,
      hasMore,
    };
  }

  async storeMessage(data: {
    conversationId: string;
    senderId: string;
    senderDeviceId: string;
    ciphertext: string;
    messageType: string;
    expiresAt?: Date;
  }) {
    const participant = await this.prisma.conversationParticipant.findFirst({
      where: { conversationId: data.conversationId, userId: data.senderId, leftAt: null },
    });
    if (!participant) throw new ForbiddenError('Not a participant');

    const device = await this.prisma.device.findUnique({ where: { deviceId: data.senderDeviceId } });

    const message = await this.prisma.message.create({
      data: {
        conversationId: data.conversationId,
        senderId: data.senderId,
        senderDeviceId: device?.id ?? data.senderDeviceId,
        ciphertext: Buffer.from(data.ciphertext, 'base64'),
        messageType: data.messageType,
        expiresAt: data.expiresAt,
      },
    });

    await this.prisma.conversation.update({
      where: { id: data.conversationId },
      data: { lastMessageAt: new Date() },
    });

    return message;
  }

  async deleteMessage(messageId: string, userId: string, deleteFor: 'self' | 'everyone') {
    const message = await this.prisma.message.findUnique({ where: { id: messageId } });
    if (!message) throw new NotFoundError('Message');

    if (deleteFor === 'everyone' && message.senderId !== userId) {
      throw new ForbiddenError('Can only delete your own messages for everyone');
    }

    await this.prisma.message.update({
      where: { id: messageId },
      data: { deletedAt: new Date(), ciphertext: Buffer.alloc(0) },
    });
  }

  async setDisappearingTimer(conversationId: string, userId: string, timerSecs: number | null) {
    await this.prisma.conversationParticipant.updateMany({
      where: { conversationId, userId },
      data: { disappearingTimerSecs: timerSecs },
    });
  }
}
