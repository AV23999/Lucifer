import Stripe from 'stripe';
import { PrismaClient } from '@prisma/client';
import { config } from '../config';
import { logger } from '../utils/logger';

export class PaymentService {
  private stripe: Stripe;

  constructor(private prisma: PrismaClient) {
    this.stripe = new Stripe(config.STRIPE_SECRET_KEY, { apiVersion: '2024-04-10' });
  }

  async createPaymentIntent(userId: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (user?.isPremium) {
      return { alreadyPremium: true };
    }

    const paymentIntent = await this.stripe.paymentIntents.create({
      amount: config.STRIPE_PREMIUM_PRICE_CENTS,
      currency: 'usd',
      metadata: { userId },
      description: 'Lucifer Premium - Lifetime Access',
    });

    await this.prisma.payment.create({
      data: {
        userId,
        stripePaymentIntentId: paymentIntent.id,
        amountCents: config.STRIPE_PREMIUM_PRICE_CENTS,
        status: 'pending',
      },
    });

    return { clientSecret: paymentIntent.client_secret };
  }

  async handleWebhook(rawBody: Buffer, signature: string) {
    let event: Stripe.Event;
    try {
      event = this.stripe.webhooks.constructEvent(rawBody, signature, config.STRIPE_WEBHOOK_SECRET);
    } catch (err) {
      logger.error('Stripe webhook signature verification failed');
      throw new Error('Invalid webhook signature');
    }

    if (event.type === 'payment_intent.succeeded') {
      const paymentIntent = event.data.object as Stripe.PaymentIntent;
      const userId = paymentIntent.metadata.userId;

      await this.prisma.$transaction([
        this.prisma.payment.updateMany({
          where: { stripePaymentIntentId: paymentIntent.id },
          data: { status: 'succeeded', paidAt: new Date() },
        }),
        this.prisma.user.update({
          where: { id: userId },
          data: { isPremium: true, premiumPaidAt: new Date() },
        }),
      ]);

      logger.info('Premium unlocked', { userId });
    }

    return { received: true };
  }

  async getPremiumStatus(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { isPremium: true, premiumPaidAt: true },
    });
    return user;
  }
}
