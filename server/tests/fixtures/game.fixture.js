export const TEST_SETTINGS = {
  difficulties: [
    { key: 'easy', label: 'Easy', points: 1, timeLimitSec: 30 },
    { key: 'medium', label: 'Medium', points: 2, timeLimitSec: 30 },
    { key: 'hard', label: 'Hard', points: 3, timeLimitSec: 45 },
  ],
  scoring: {
    wrongPenalty: -1,
    wrongCooldownMs: 3000,
    speedBonusMaxRatio: 0.5,
    streakThreshold: 3,
    streakBonusPoints: 1,
  },
  game: {
    maxPlayersPerRoom: 50,
    defaultQuestionCount: 2,
    questionCountOptions: [2, 5],
    roundAdvanceDelayMs: 5000,
    hostDisconnectGraceMs: 30000,
    tabSwitchPolicy: 'warning_then_out',
    tabSwitchMaxWarnings: 1,
    chatMaxLength: 300,
  },
  playerColors: ['#4f46e5', '#0891b2'],
};

export const TEST_QUESTIONS = [
  {
    topic: 'DSA',
    difficulty: 'easy',
    timeLimitSec: 30,
    text: 'Fixture question 1: What is the lookup time in a hash table on average?',
    options: ['O(1)', 'O(n)', 'O(log n)', 'O(n^2)'],
    correctOption: 0,
    solution: 'Average hash table lookup is constant time.',
    trick: 'Hashing maps keys directly to buckets.',
  },
  {
    topic: 'DSA',
    difficulty: 'easy',
    timeLimitSec: 30,
    text: 'Fixture question 2: Which traversal uses a FIFO queue?',
    options: ['DFS', 'BFS', 'Inorder', 'Postorder'],
    correctOption: 1,
    solution: 'BFS uses a queue to traverse level by level.',
    trick: 'B -> Q.',
  },
];

