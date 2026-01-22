// Run this with: node lib/crypto/generate-keys.js
const crypto = require('crypto');

const { publicKey, privateKey } = crypto.generateKeyPairSync('rsa', {
  modulusLength: 2048,
  publicKeyEncoding: { type: 'spki', format: 'pem' },
  privateKeyEncoding: { type: 'pkcs8', format: 'pem' }
});

console.log('='.repeat(60));
console.log('Generated RSA Key Pair for SSO');
console.log('='.repeat(60));
console.log('\n1. Add to Hub .env (SSO_PRIVATE_KEY and SSO_PUBLIC_KEY):\n');
console.log('SSO_PRIVATE_KEY="' + privateKey.replace(/\n/g, '\\n') + '"');
console.log('\nSSO_PUBLIC_KEY="' + publicKey.replace(/\n/g, '\\n') + '"');
console.log('\n2. Add to System .env (HUB_SSO_PUBLIC_KEY):\n');
console.log('HUB_SSO_PUBLIC_KEY="' + publicKey.replace(/\n/g, '\\n') + '"');
console.log('\n' + '='.repeat(60));
