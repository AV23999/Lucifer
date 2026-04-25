import { PrismaClient } from '@prisma/client';
import { logger } from '../utils/logger';

export async function deleteExpiredMessages(prisma: PrismaClient) {
  const result = await prisma.message.updateMany({
    where: {
      expiresAt: { lte: new Date() },
      deletedAt: null,
    },
    data: {
      deletedAt: new Date(),
      ciphertext: Buffer.alloc(0),
    },
  });
  if (result.count > 0) {
    logger.info('Deleted expired messages', { count: result.count });
  }
}
