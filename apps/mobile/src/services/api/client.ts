import axios, { AxiosInstance, InternalAxiosRequestConfig } from 'axios';
import * as SecureStore from 'expo-secure-store';

// @ts-ignore - process.env is available in Expo via babel env plugin
const BASE_URL: string = (typeof process !== 'undefined' ? (process as any).env?.EXPO_PUBLIC_API_URL : undefined) ?? 'http://localhost:3000/api/v1';

export const api: AxiosInstance = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

// Attach access token to every request
api.interceptors.request.use(async (config: InternalAxiosRequestConfig) => {
  const token = await SecureStore.getItemAsync('lucifer_access_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auto-refresh on 401
api.interceptors.response.use(
  r => r,
  async error => {
    const originalRequest = error.config;
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      try {
        const refreshToken = await SecureStore.getItemAsync('lucifer_refresh_token');
        if (!refreshToken) throw new Error('No refresh token');
        const res = await axios.post(`${BASE_URL}/auth/refresh`, { refreshToken });
        const { accessToken } = res.data;
        await SecureStore.setItemAsync('lucifer_access_token', accessToken);
        originalRequest.headers.Authorization = `Bearer ${accessToken}`;
        return api(originalRequest);
      } catch {
        await SecureStore.deleteItemAsync('lucifer_access_token');
        await SecureStore.deleteItemAsync('lucifer_refresh_token');
        // Signal to authStore to log out
        return Promise.reject(error);
      }
    }
    return Promise.reject(error);
  }
);

export async function storeTokens(accessToken: string, refreshToken: string) {
  await SecureStore.setItemAsync('lucifer_access_token', accessToken);
  await SecureStore.setItemAsync('lucifer_refresh_token', refreshToken);
}

export async function clearTokens() {
  await SecureStore.deleteItemAsync('lucifer_access_token');
  await SecureStore.deleteItemAsync('lucifer_refresh_token');
}
