import { FastifyInstance, FastifyRequest } from 'fastify';
import { PaymentService } from '../../services/paymentService';
import { authenticate } from '../../middleware/authenticate';

export async function paymentRoutes(app: FastifyInstance) {
  const paymentService = new PaymentService(app.prisma);

  app.post('/create-intent', { preHandler: [authenticate] }, async (request, reply) => {
    const result = await paymentService.createPaymentIntent(request.userId);
    return reply.send(result);
  });

  app.post('/webhook', {}, async (request: FastifyRequest & { rawBody?: Buffer }, reply) => {
    const signature = request.headers['stripe-signature'] as string;
    const body = request.rawBody ?? Buffer.from(JSON.stringify(request.body));
    try {
      const result = await paymentService.handleWebhook(body, signature);
      return reply.send(result);
    } catch {
      return reply.status(400).send({ error: 'Webhook error' });
    }
  });

  app.get('/status', { preHandler: [authenticate] }, async (request, reply) => {
    const status = await paymentService.getPremiumStatus(request.userId);
    return reply.send(status);
  });
}
