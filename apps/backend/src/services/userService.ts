import { PrismaClient } from '@prisma/client';
import { NotFoundError } from '../utils/errors';

export class UserService {
  constructor(private prisma: PrismaClient) {}

  async searchUsers(query: string, currentUserId: string) {
    const results = await this.prisma.user.findMany({
      where: {
        AND: [
          { isBanned: false },
          { id: { not: currentUserId } },
          {
            OR: [
              { username: { contains: query, mode: 'insensitive' } },
              { displayName: { contains: query, mode: 'insensitive' } },
            ],
          },
        ],
      },
      select: {
        id: true,
        username: true,
        displayName: true,
        avatarUrl: true,
        bio: true,
        isPremium: true,
        showLastSeen: true,
        lastSeenAt: true,
      },
      take: 20,
    });

    return results.map(u => ({
      ...u,
      lastSeenAt: u.showLastSeen ? u.lastSeenAt : undefined,
    }));
  }

  async getProfile(username: string, currentUserId: string) {
    const user = await this.prisma.user.findUnique({
      where: { username },
      select: {
        id: true,
        username: true,
        displayName: true,
        avatarUrl: true,
        bio: true,
        isPremium: true,
        showLastSeen: true,
        lastSeenAt: true,
        createdAt: true,
        blocking: {
          where: { blockedId: currentUserId },
          select: { blockedId: true },
        },
      },
    });

    if (!user) throw new NotFoundError('User');

    return {
      id: user.id,
      username: user.username,
      displayName: user.displayName,
      avatarUrl: user.avatarUrl,
      bio: user.bio,
      isPremium: user.isPremium,
      lastSeenAt: user.showLastSeen ? user.lastSeenAt : undefined,
      createdAt: user.createdAt,
      isBlocked: user.blocking.length > 0,
    };
  }

  async updateProfile(userId: string, data: { displayName?: string; bio?: string; avatarUrl?: string; showLastSeen?: boolean }) {
    return this.prisma.user.update({
      where: { id: userId },
      data,
      select: {
        id: true,
        username: true,
        displayName: true,
        avatarUrl: true,
        bio: true,
        isPremium: true,
        showLastSeen: true,
      },
    });
  }

  async blockUser(blockerId: string, blockedId: string) {
    await this.prisma.userBlock.upsert({
      where: { blockerId_blockedId: { blockerId, blockedId } },
      create: { blockerId, blockedId },
      update: {},
    });
  }

  async unblockUser(blockerId: string, blockedId: string) {
    await this.prisma.userBlock.deleteMany({ where: { blockerId, blockedId } });
  }

  async getDevices(userId: string) {
    return this.prisma.device.findMany({
      where: { userId },
      select: { id: true, deviceId: true, deviceName: true, platform: true, lastActiveAt: true, createdAt: true },
    });
  }

  async revokeDevice(userId: string, deviceId: string) {
    const device = await this.prisma.device.findFirst({ where: { id: deviceId, userId } });
    if (!device) throw new NotFoundError('Device');
    await this.prisma.device.delete({ where: { id: deviceId } });
  }
}
