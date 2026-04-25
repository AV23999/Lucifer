import { PrismaClient } from '@prisma/client';
import { NotFoundError, ValidationError } from '../utils/errors';

export class KeyService {
  constructor(private prisma: PrismaClient) {}

  async publishKeys(
    deviceId: string,
    data: {
      identityKeyPub: string;
      signedPrekeyId: number;
      signedPrekeyPub: string;
      signedPrekeySig: string;
      oneTimePrekeys: Array<{ id: number; publicKey: string }>;
    }
  ) {
    const device = await this.prisma.device.findUnique({ where: { deviceId } });
    if (!device) throw new NotFoundError('Device');

    await this.prisma.identityKey.upsert({
      where: { deviceId: device.id },
      create: {
        deviceId: device.id,
        identityKeyPub: Buffer.from(data.identityKeyPub, 'base64'),
        signedPrekeyId: data.signedPrekeyId,
        signedPrekeyPub: Buffer.from(data.signedPrekeyPub, 'base64'),
        signedPrekeySig: Buffer.from(data.signedPrekeySig, 'base64'),
      },
      update: {
        signedPrekeyId: data.signedPrekeyId,
        signedPrekeyPub: Buffer.from(data.signedPrekeyPub, 'base64'),
        signedPrekeySig: Buffer.from(data.signedPrekeySig, 'base64'),
      },
    });

    if (data.oneTimePrekeys.length > 0) {
      await this.prisma.oneTimePrekey.createMany({
        data: data.oneTimePrekeys.map(k => ({
          deviceId: device.id,
          keyId: k.id,
          publicKey: Buffer.from(k.publicKey, 'base64'),
        })),
        skipDuplicates: true,
      });
    }

    return { success: true };
  }

  async fetchKeyBundle(userId: string) {
    const devices = await this.prisma.device.findMany({
      where: { userId },
      include: { identityKey: true },
    });

    if (!devices.length) throw new NotFoundError('User devices');

    const device = devices[0];
    if (!device.identityKey) throw new NotFoundError('Identity key');

    // Atomically claim one OTPK
    const otpk = await this.prisma.oneTimePrekey.findFirst({
      where: { deviceId: device.id, usedAt: null },
      orderBy: { createdAt: 'asc' },
    });

    if (otpk) {
      await this.prisma.oneTimePrekey.update({
        where: { id: otpk.id },
        data: { usedAt: new Date() },
      });
    }

    return {
      userId,
      deviceId: device.deviceId,
      identityKeyPub: device.identityKey.identityKeyPub.toString('base64'),
      signedPrekeyId: device.identityKey.signedPrekeyId,
      signedPrekeyPub: device.identityKey.signedPrekeyPub.toString('base64'),
      signedPrekeySig: device.identityKey.signedPrekeySig.toString('base64'),
      oneTimePrekeyId: otpk?.keyId,
      oneTimePrekeyPub: otpk?.publicKey.toString('base64'),
    };
  }

  async getOtpkCount(deviceId: string): Promise<number> {
    const device = await this.prisma.device.findUnique({ where: { deviceId } });
    if (!device) return 0;
    return this.prisma.oneTimePrekey.count({
      where: { deviceId: device.id, usedAt: null },
    });
  }
}
