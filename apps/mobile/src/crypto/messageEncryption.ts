import nacl from 'tweetnacl';
import { encodeUTF8, decodeUTF8, encodeBase64, decodeBase64 } from 'tweetnacl-util';
import { keyStore } from './keyStore';

interface Session {
  sharedKey: string; // base64
  nonce: number;
}

function deriveNonce(counter: number): Uint8Array {
  const nonce = new Uint8Array(nacl.box.nonceLength);
  const view = new DataView(nonce.buffer);
  view.setUint32(20, counter);
  return nonce;
}

export async function encryptMessage(
  conversationId: string,
  plaintext: string,
  remotePublicKey: Uint8Array
): Promise<string> {
  const sessionRaw = await keyStore.getSession(conversationId);
  let session: Session;

  if (sessionRaw) {
    session = JSON.parse(sessionRaw) as Session;
  } else {
    const myKeyPair = await keyStore.getIdentityKeyPair();
    if (!myKeyPair) throw new Error('Identity key not found');
    const sharedKey = nacl.box.before(remotePublicKey, myKeyPair.privateKey);
    session = { sharedKey: encodeBase64(sharedKey), nonce: 0 };
  }

  const sharedKey = decodeBase64(session.sharedKey);
  const nonce = deriveNonce(session.nonce);
  const messageBytes = decodeUTF8(plaintext);
  const encrypted = nacl.box.after(messageBytes, nonce, sharedKey);

  // Advance nonce counter and persist
  const updatedSession: Session = { sharedKey: session.sharedKey, nonce: session.nonce + 1 };
  await keyStore.storeSession(conversationId, JSON.stringify(updatedSession));

  // Ciphertext = counter(4 bytes) || encrypted
  const counterBytes = new Uint8Array(4);
  new DataView(counterBytes.buffer).setUint32(0, session.nonce);
  const combined = new Uint8Array(counterBytes.length + encrypted.length);
  combined.set(counterBytes);
  combined.set(encrypted, counterBytes.length);

  return encodeBase64(combined);
}

export async function decryptMessage(
  conversationId: string,
  ciphertext: string,
  senderPublicKey: Uint8Array
): Promise<string> {
  const combined = decodeBase64(ciphertext);
  const counterBytes = combined.slice(0, 4);
  const encrypted = combined.slice(4);
  const counter = new DataView(counterBytes.buffer, counterBytes.byteOffset, 4).getUint32(0);

  const sessionRaw = await keyStore.getSession(conversationId);
  let sharedKey: Uint8Array;

  if (sessionRaw) {
    const session = JSON.parse(sessionRaw) as Session;
    sharedKey = decodeBase64(session.sharedKey);
  } else {
    const myKeyPair = await keyStore.getIdentityKeyPair();
    if (!myKeyPair) throw new Error('Identity key not found');
    sharedKey = nacl.box.before(senderPublicKey, myKeyPair.privateKey);
    await keyStore.storeSession(conversationId, JSON.stringify({ sharedKey: encodeBase64(sharedKey), nonce: 0 }));
  }

  const nonce = deriveNonce(counter);
  const decrypted = nacl.box.open.after(encrypted, nonce, sharedKey);
  if (!decrypted) throw new Error('Decryption failed — message may be corrupted or tampered');

  const text = encodeUTF8(decrypted);

  // Zero sensitive data
  sharedKey.fill(0);
  decrypted.fill(0);

  return text;
}
