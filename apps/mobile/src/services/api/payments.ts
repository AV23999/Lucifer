import { api } from './client';

export const paymentsApi = {
  async createPaymentIntent(): Promise<{ clientSecret: string } | { alreadyPremium: true }> {
    const res = await api.post('/payments/create-intent');
    return res.data;
  },

  async getPremiumStatus(): Promise<{ isPremium: boolean; premiumPaidAt: string | null }> {
    const res = await api.get('/payments/status');
    return res.data;
  },
};
