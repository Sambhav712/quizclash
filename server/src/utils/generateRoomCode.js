import crypto from 'node:crypto';
import { ROOM_CODE_ALPHABET, ROOM_CODE_LENGTH } from '../constants/game.constants.js';

/**
 * Generates a cryptographically random Base32 room code without ambiguous characters.
 * @param {number} length
 * @returns {string}
 */
export function generateRoomCode(length = ROOM_CODE_LENGTH) {
  const bytes = crypto.randomBytes(length);
  let code = '';
  for (let i = 0; i < length; i += 1) {
    code += ROOM_CODE_ALPHABET[bytes[i] % ROOM_CODE_ALPHABET.length];
  }
  return code;
}

