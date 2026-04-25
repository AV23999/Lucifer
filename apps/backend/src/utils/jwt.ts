import * as jose from 'jose';
import { config } from '../config';

interface JWTPayload {
  sub: string;
  deviceId: string;
  isPremium: boolean;
}

let privateKey: jose.KeyLike | Uint8Array;
let publicKey: jose.KeyLike | Uint8Array;

async function getKeys() {
  if (!privateKey) {
    const secret = new TextEncoder().encode(config.jwtPrivateKey);
    privateKey = secret;
    publicKey = secret;
  }
  return { privateKey, publicKey };
}

export async function signAccessToken(payload: JWTPayload): Promise<string> {
  const { privateKey: key } = await getKeys();
  return new jose.SignJWT({ ...payload })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(config.JWT_ACCESS_EXPIRY)
    .setJti(crypto.randomUUID())
    .sign(key);
}

export async function verifyAccessToken(token: string): Promise<JWTPayload & { jti: string }> {
  const { publicKey: key } = await getKeys();
  const { payload } = await jose.jwtVerify(token, key);
  return payload as unknown as JWTPayload & { jti: string };
}
