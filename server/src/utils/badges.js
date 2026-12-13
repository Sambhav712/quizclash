export function computePlayerProgress(stats = {}) {
  const wins = stats.wins ?? 0;
  const played = stats.played ?? 0;
  const correct = stats.correct ?? 0;
  const wrong = stats.wrong ?? 0;
  const total = correct + wrong;
  const accuracy = total > 0 ? Math.round((correct / total) * 100) : 0;
  const xp = correct * 10 + wins * 25 + played * 5;
  const level = Math.floor(xp / 100) + 1;
  const levelProgress = xp % 100;

  const badges = [
    {
      key: 'first_win',
      title: 'First Victory',
      description: 'Win your first live quiz match',
      unlocked: wins >= 1,
      progress: Math.min(100, wins * 100),
    },
    {
      key: 'warm_up',
      title: 'Warm-Up',
      description: 'Complete 5 quiz matches',
      unlocked: played >= 5,
      progress: Math.min(100, Math.round((played / 5) * 100)),
    },
    {
      key: 'grinder',
      title: 'Quiz Grinder',
      description: 'Complete 25 quiz matches',
      unlocked: played >= 25,
      progress: Math.min(100, Math.round((played / 25) * 100)),
    },
    {
      key: 'sharp_shooter',
      title: 'Sharp Shooter',
      description: 'Reach 75%+ accuracy across 20 answers',
      unlocked: total >= 20 && accuracy >= 75,
      progress: Math.min(
        100,
        Math.round(((Math.min(total, 20) / 20) * 50) + (Math.min(accuracy, 75) / 75) * 50)
      ),
    },
    {
      key: 'century',
      title: 'Century Solver',
      description: 'Answer 100 questions correctly',
      unlocked: correct >= 100,
      progress: Math.min(100, Math.round((correct / 100) * 100)),
    },
    {
      key: 'champion',
      title: 'Arena Champion',
      description: 'Win 10 quiz matches',
      unlocked: wins >= 10,
      progress: Math.min(100, Math.round((wins / 10) * 100)),
    },
  ];

  return {
    xp,
    level,
    levelProgress,
    accuracy,
    badges,
    unlockedCount: badges.filter((b) => b.unlocked).length,
  };
}

