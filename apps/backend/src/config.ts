import { z } from 'zod';
import * as fs from 'fs';
import * as path from 'path';

const envSchema = z.object({
  DATABASE_URL: z.string(),
  REDIS_URL: z.string(),
  JWT_PRIVATE_KEY_PATH: z.string().optional(),
  JWT_PUBLIC_KEY_PATH: z.string().optional(),
  JWT_SECRET: z.string().optional(),
  JWT_ACCESS_EXPIRY: z.string().default('15m'),
  JWT_REFRESH_EXPIRY: z.string().default('30d'),
  PORT: z.coerce.number().default(3000),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  API_BASE_URL: z.string().default('http://localhost:3000'),
  STRIPE_SECRET_KEY: z.string().default('sk_test_placeholder'),
  STRIPE_WEBHOOK_SECRET: z.string().default('whsec_placeholder'),
  STRIPE_PREMIUM_PRICE_CENTS: z.coerce.number().default(1500),
  MINIO_ENDPOINT: z.string().default('localhost'),
  MINIO_PORT: z.coerce.number().default(9000),
  MINIO_ACCESS_KEY: z.string().default('minioadmin'),
  MINIO_SECRET_KEY: z.string().default('minioadmin'),
  MINIO_BUCKET: z.string().default('lucifer-media'),
  MINIO_USE_SSL: z.string().transform(v => v === 'true').default('false'),
  EXPO_ACCESS_TOKEN: z.string().default(''),
  FRONTEND_URL: z.string().default('http://localhost:19000'),
});

const env = envSchema.parse(process.env);

function loadKey(keyPath: string | undefined, fallback: string): string {
  if (keyPath) {
    const resolved = path.resolve(keyPath);
    if (fs.existsSync(resolved)) return fs.readFileSync(resolved, 'utf-8');
  }
  return fallback;
}

export const config = {
  ...env,
  jwtPrivateKey: env.JWT_PRIVATE_KEY_PATH
    ? loadKey(env.JWT_PRIVATE_KEY_PATH, env.JWT_SECRET ?? 'dev-secret-change-in-production')
    : (env.JWT_SECRET ?? 'dev-secret-change-in-production'),
  jwtPublicKey: env.JWT_PUBLIC_KEY_PATH
    ? loadKey(env.JWT_PUBLIC_KEY_PATH, env.JWT_SECRET ?? 'dev-secret-change-in-production')
    : (env.JWT_SECRET ?? 'dev-secret-change-in-production'),
  isDev: env.NODE_ENV === 'development',
  isProd: env.NODE_ENV === 'production',
};
