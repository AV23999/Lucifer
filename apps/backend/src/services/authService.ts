import { PrismaClient } from '@prisma/client';
import { hashPassword, verifyPassword, hashEmail, hashToken, generateSecureToken } from '../utils/hash';
import { signAccessToken } from '../utils/jwt';
import { AuthError, ValidationError, AppError } from '../utils/errors';
import { Redis } from 'ioredis';
import type { RegisterRequest, LoginRequest } from '@lucifer/shared-types';

const LOCKOUT_THRESHOLD = 10;
const LOCKOUT_TTL = 900; // 15 minutes

export class AuthService {
  constructor(private prisma: PrismaClient, private redis: Redis) {}

  async register(data: RegisterRequest) {
    const { username, email, password, displayName, deviceId, deviceName, platform, keyBundle } = data;

    if (username.length < 3 || !/^[a-z0-9_]+$/.test(username)) {
      throw new ValidationError('Username must be 3+ characters, lowercase letters, numbers, or underscores');
    }
    if (password.length < 8) {
      throw new ValidationError('Password must be at least 8 characters');
    }

    const existing = await this.prisma.user.findFirst({
      where: { OR: [{ username }, ...(email ? [{ emailHash: hashEmail(email) }] : [])] },
    });
    if (existing) {
      throw new ValidationError('Username or email already in use');
    }

    const passwordHash = await hashPassword(password);
    const emailHash = email ? hashEmail(email) : undefined;

    const user = await this.prisma.user.create({
      data: {
        username,
        displayName,
        emailHash,
        passwordHash,
        devices: {
          create: {
            deviceId,
            deviceName,
            platform,
            identityKey: {
              create: {
                identityKeyPub: Buffer.from(keyBundle.identityKeyPub, 'base64'),
                signedPrekeyId: keyBundle.signedPrekeyId,
                signedPrekeyPub: Buffer.from(keyBundle.signedPrekeyPub, 'base64'),
                signedPrekeySig: Buffer.from(keyBundle.signedPrekeySig, 'base64'),
              },
            },
            oneTimePrekeys: {
              create: keyBundle.oneTimePrekeys.map(k => ({
                keyId: k.id,
                publicKey: Buffer.from(k.publicKey, 'base64'),
              })),
            },
          },
        },
      },
      include: { devices: true },
    });

    const device = user.devices[0];
    const tokens = await this.issueTokens(user.id, device.id, user.isPremium);
    return { user, tokens };
  }

  async login(data: LoginRequest) {
    const { identifier, password, deviceId } = data;

    const lockKey = `login_lock:${identifier}`;
    const attempts = await this.redis.get(lockKey);
    if (attempts && parseInt(attempts) >= LOCKOUT_THRESHOLD) {
      throw new AppError('Account temporarily locked. Try again in 15 minutes.', 429, 'ACCOUNT_LOCKED');
    }

    const user = await this.prisma.user.findFirst({
      where: {
        OR: [
          { username: identifier },
          { emailHash: hashEmail(identifier) },
        ],
      },
    });

    const validPassword = user ? await verifyPassword(user.passwordHash, password) : false;

    if (!user || !validPassword) {
      if (user) {
        const current = await this.redis.incr(lockKey);
        if (current === 1) await this.redis.expire(lockKey, LOCKOUT_TTL);
      }
      // Identical error regardless of whether user exists (prevents enumeration)
      throw new AuthError('Invalid credentials');
    }

    if (user.isBanned) {
      throw new AuthError('Account suspended');
    }

    await this.redis.del(lockKey);

    let device = await this.prisma.device.findUnique({ where: { deviceId } });
    if (!device) {
      device = await this.prisma.device.create({
        data: { userId: user.id, deviceId, platform: 'android' },
      });
    }

    await this.prisma.user.update({ where: { id: user.id }, data: { lastSeenAt: new Date() } });

    const tokens = await this.issueTokens(user.id, device.id, user.isPremium);
    return { user, tokens };
  }

  async refreshTokens(rawRefreshToken: string) {
    const tokenHash = hashToken(rawRefreshToken);
    const stored = await this.prisma.refreshToken.findUnique({
      where: { tokenHash },
      include: { user: true, device: true },
    });

    if (!stored || stored.revokedAt || stored.expiresAt < new Date()) {
      throw new AuthError('Invalid or expired refresh token');
    }

    // Rotate: revoke old, issue new
    await this.prisma.refreshToken.update({ where: { id: stored.id }, data: { revokedAt: new Date() } });
    const tokens = await this.issueTokens(stored.userId, stored.deviceId, stored.user.isPremium);
    return { tokens };
  }

  async logout(rawRefreshToken: string) {
    const tokenHash = hashToken(rawRefreshToken);
    await this.prisma.refreshToken.updateMany({
      where: { tokenHash },
      data: { revokedAt: new Date() },
    });
  }

  private async issueTokens(userId: string, deviceId: string, isPremium: boolean) {
    const accessToken = await signAccessToken({ sub: userId, deviceId, isPremium });

    const rawRefresh = generateSecureToken(32);
    const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);

    await this.prisma.refreshToken.create({
      data: {
        userId,
        deviceId,
        tokenHash: hashToken(rawRefresh),
        expiresAt,
      },
    });

    return { accessToken, refreshToken: rawRefresh, expiresIn: 900 };
  }
}
