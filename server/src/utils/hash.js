import crypto from 'node:crypto';

/**
 * Computes SHA-256 hex digest of a string (for tokens and question deduplication).
 * @param {string} value
 * @returns {string}
 */
export function sha256(value) {
  return crypto.createHash('sha256').update(String(value)).digest('hex');
}

/**
 * Normalizes question text before hashing so trivial whitespace/case differences dedup.
 * @param {string} text
 * @returns {string}
 */
export function hashQuestionText(text) {
  const normalized = String(text)
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
  return sha256(normalized);
}

/**
 * Generates a 256-bit random token (hex).
 * @returns {string}
 */
export function generateRandomToken() {
  return crypto.randomBytes(32).toString('hex');
}

/**
 * Constant-time comparison for two hex/utf8 strings.
 * @param {string} a
 * @param {string} b
 * @returns {boolean}
 */
export function safeCompare(a, b) {
  const bufA = Buffer.from(String(a));
  const bufB = Buffer.from(String(b));
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

