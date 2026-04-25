import { api, storeTokens, clearTokens } from './client';
import type { RegisterRequest, LoginRequest, AuthTokens } from '@lucifer/shared-types';

export const authApi = {
  async register(data: RegisterRequest) {
    const res = await api.post('/auth/register', data);
    const { tokens } = res.data;
    await storeTokens(tokens.accessToken, tokens.refreshToken);
    return res.data;
  },

  async login(data: LoginRequest) {
    const res = await api.post('/auth/login', data);
    const { tokens } = res.data;
    await storeTokens(tokens.accessToken, tokens.refreshToken);
    return res.data;
  },

  async logout(refreshToken: string) {
    try {
      await api.post('/auth/logout', { refreshToken });
    } finally {
      await clearTokens();
    }
  },
};
