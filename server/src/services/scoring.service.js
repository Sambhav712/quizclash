export class ClassicScoring {
  calculate({ difficulty, timeTakenMs, timeLimitMs, streakAfter, settings }) {
    const diffConfig = (settings?.difficulties || []).find((d) => d.key === difficulty);
    const base = diffConfig?.points ?? 1;
    const maxRatio = settings?.scoring?.speedBonusMaxRatio ?? 0;
    const streakThreshold = settings?.scoring?.streakThreshold ?? 3;
    const streakBonusPoints = settings?.scoring?.streakBonusPoints ?? 0;

    const clampedRatio = Math.max(0, Math.min(1, 1 - timeTakenMs / Math.max(1, timeLimitMs)));
    const speedBonus = base * maxRatio * clampedRatio;
    const streakBonus = streakAfter >= streakThreshold ? streakBonusPoints : 0;

    return Math.round((base + speedBonus + streakBonus) * 10) / 10;
  }
}

export class ScoringService {
  constructor(strategy = new ClassicScoring()) {
    this.strategy = strategy;
  }

  calculateCorrectPoints({ difficulty, timeTakenMs, timeLimitMs, currentStreak, settings }) {
    return this.strategy.calculate({
      difficulty,
      timeTakenMs,
      timeLimitMs,
      streakAfter: currentStreak + 1,
      settings,
    });
  }

  getWrongPenalty(settings) {
    return settings?.scoring?.wrongPenalty ?? -1;
  }
}
