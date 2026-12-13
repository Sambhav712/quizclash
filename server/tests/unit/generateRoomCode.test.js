import { describe, it, expect } from 'vitest';
import { generateRoomCode } from '../../src/utils/generateRoomCode.js';
import { ROOM_CODE_ALPHABET, ROOM_CODE_LENGTH } from '../../src/constants/game.constants.js';

describe('generateRoomCode', () => {
  it('generates a 6-char Base32 code without ambiguous characters', () => {
    for (let i = 0; i < 50; i += 1) {
      const code = generateRoomCode();
      expect(code).toHaveLength(ROOM_CODE_LENGTH);
      for (const ch of code) {
        expect(ROOM_CODE_ALPHABET).toContain(ch);
      }
      expect(code).not.toMatch(/[0O1IL]/);
    }
  });
});
