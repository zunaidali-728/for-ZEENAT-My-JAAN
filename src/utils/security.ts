/**
 * Verifies the entrance passphrase using SHA-256 hashing via Web Crypto API.
 * Never stores or compares against a plaintext secret in source code.
 */
export async function verifyPassphrase(
  input: string,
  salt: string,
  expectedHashHex: string
): Promise<boolean> {
  const normalized = input.trim().toLowerCase();
  if (!normalized) return false;

  const payload = `${salt}:${normalized}`;

  if (typeof window !== 'undefined' && window.crypto?.subtle) {
    const encoded = new TextEncoder().encode(payload);
    const digest = await window.crypto.subtle.digest('SHA-256', encoded);
    const hex = Array.from(new Uint8Array(digest))
      .map((byte) => byte.toString(16).padStart(2, '0'))
      .join('');
    return constantTimeEqual(hex, expectedHashHex.toLowerCase());
  }

  return false;
}

function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}
