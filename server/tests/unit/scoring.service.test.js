import { describe, it, expect } from 'vitest';
import { ScoringService } from '../../src/services/scoring.service.js';
import { TEST_SETTINGS } from '../fixtures/game.fixture.js';

describe('ScoringService', () => {
  const scoring = new ScoringService();

  it('computes base + speed bonus using settings from DB', () => {
    const easyInstant = scoring.calculateCorrectPoints({
      difficulty: 'easy',
      timeTakenMs: 0,
      timeLimitMs: 30000,
      currentStreak: 0,
      settings: TEST_SETTINGS,
    });
    expect(easyInstant).toBe(1.5);

    const mediumHalf = scoring.calculateCorrectPoints({
      difficulty: 'medium',
      timeTakenMs: 15000,
      timeLimitMs: 30000,
      currentStreak: 0,
      settings: TEST_SETTINGS,
    });
    expect(mediumHalf).toBe(2.5);

    const hardEnd = scoring.calculateCorrectPoints({
      difficulty: 'hard',
      timeTakenMs: 30000,
      timeLimitMs: 30000,
      currentStreak: 0,
      settings: TEST_SETTINGS,
    });
    expect(hardEnd).toBe(3);
  });

  it('adds streak bonus starting at configured threshold', () => {
    const secondCorrect = scoring.calculateCorrectPoints({
      difficulty: 'easy',
      timeTakenMs: 30000,
      timeLimitMs: 30000,
      currentStreak: 1,
      settings: TEST_SETTINGS,
    });
    expect(secondCorrect).toBe(1);

    const thirdCorrect = scoring.calculateCorrectPoints({
      difficulty: 'easy',
      timeTakenMs: 30000,
      timeLimitMs: 30000,
      currentStreak: 2,
      settings: TEST_SETTINGS,
    });
    expect(thirdCorrect).toBe(2);
  });

  it('returns configured wrong answer penalty', () => {
    expect(scoring.getWrongPenalty(TEST_SETTINGS)).toBe(-1);
  });
});
