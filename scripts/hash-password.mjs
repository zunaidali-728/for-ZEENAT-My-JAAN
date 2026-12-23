import crypto from 'node:crypto';

const secret = process.argv[2];
const salt = process.argv[3] || 'olu-2026-v1';

if (!secret) {
  console.log('Usage: node scripts/hash-password.mjs "your-secret-phrase" [salt]');
  process.exit(1);
}

const normalized = secret.trim().toLowerCase();
const hash = crypto.createHash('sha256').update(`${salt}:${normalized}`).digest('hex');

console.log('Paste these into src/config/proposalConfig.ts -> security:');
console.log(`salt: '${salt}',`);
console.log(`passwordHash: '${hash}',`);
