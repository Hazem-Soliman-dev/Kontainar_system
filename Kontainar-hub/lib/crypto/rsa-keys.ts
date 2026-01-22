import { generateKeyPairSync } from 'node:crypto';

/**
 * Generate RSA key pair for SSO JWT signing
 */
export function generateRSAKeyPair() {
  return generateKeyPairSync('rsa', {
    modulusLength: 2048,
    publicKeyEncoding: { type: 'spki', format: 'pem' },
    privateKeyEncoding: { type: 'pkcs8', format: 'pem' }
  });
}

/**
 * Get private key from environment
 */
export function getPrivateKey(): string {
  const key = process.env.SSO_PRIVATE_KEY;
  if (!key) {
    throw new Error('SSO_PRIVATE_KEY not configured in environment variables');
  }
  return key.replace(/\\n/g, '\n');
}

/**
 * Get public key from environment
 */
export function getPublicKey(): string {
  const key = process.env.SSO_PUBLIC_KEY;
  if (!key) {
    throw new Error('SSO_PUBLIC_KEY not configured in environment variables');
  }
  return key.replace(/\\n/g, '\n');
}
