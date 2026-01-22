/**
 * RSA Key Pair Generator for SSO
 * 
 * Generates RS256 key pairs for JWT signing and verification
 * Run: node scripts/generate-keys.js
 */

const crypto = require('crypto');

function generateRSAKeyPair() {
  const { publicKey, privateKey } = crypto.generateKeyPairSync('rsa', {
    modulusLength: 2048,
    publicKeyEncoding: {
      type: 'spki',
      format: 'pem'
    },
    privateKeyEncoding: {
      type: 'pkcs8',
      format: 'pem'
    }
  });

  return { publicKey, privateKey };
}

function main() {
  console.log('🔐 Generating RSA Key Pair for SSO...\n');
  
  const { publicKey, privateKey } = generateRSAKeyPair();
  
  console.log('✅ Keys generated successfully!\n');
  console.log('================================================');
  console.log('PRIVATE KEY (Add to Hub .env as SSO_PRIVATE_KEY):');
  console.log('================================================');
  console.log(privateKey);
  console.log('\n================================================');
  console.log('PUBLIC KEY (Add to Hub .env as SSO_PUBLIC_KEY and Sub-Store .env as HUB_PUBLIC_KEY):');
  console.log('================================================');
  console.log(publicKey);
  console.log('\n📝 Remember to:');
  console.log('  1. Copy PRIVATE KEY to Kontainar-hub/.env -> SSO_PRIVATE_KEY');
  console.log('  2. Copy PUBLIC KEY to Kontainar-hub/.env -> SSO_PUBLIC_KEY');
  console.log('  3. Copy PUBLIC KEY to hadoola-store/.env -> HUB_PUBLIC_KEY');
  console.log('  4. Keep private key SECRET - never commit to git!');
}

main();
