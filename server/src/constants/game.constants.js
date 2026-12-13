export const ROLES = Object.freeze({
  USER: 'user',
  MODERATOR: 'moderator',
  ADMIN: 'admin',
});

export const ROOM_MODES = Object.freeze({
  RACE: 'race',
  SOLO: 'solo',
  REVISION: 'revision',
});

export const ROOM_STATUSES = Object.freeze({
  LOBBY: 'lobby',
  LIVE: 'live',
  FINISHED: 'finished',
});

export const ROUND_STATUSES = Object.freeze({
  OPEN: 'open',
  REVEALING: 'revealing',
  CLOSED: 'closed',
});

export const PLAYER_STATUSES = Object.freeze({
  ACTIVE: 'active',
  OUT: 'out',
  LEFT: 'left',
});

export const QUESTION_STATUSES = Object.freeze({
  DRAFT: 'draft',
  PUBLISHED: 'published',
  ARCHIVED: 'archived',
});

export const WRONG_QUESTION_STATUSES = Object.freeze({
  PENDING: 'pending',
  MASTERED: 'mastered',
});

export const CHAT_KINDS = Object.freeze({
  CHAT: 'chat',
  HELP: 'help',
  SOLUTION: 'solution',
});

export const REPORT_TARGET_TYPES = Object.freeze({
  QUESTION: 'question',
  CHAT: 'chat',
});

export const REPORT_STATUSES = Object.freeze({
  OPEN: 'open',
  RESOLVED: 'resolved',
  DISMISSED: 'dismissed',
});

export const TAB_SWITCH_POLICIES = Object.freeze({
  WARNING_THEN_OUT: 'warning_then_out',
  OFF: 'off',
});

export const CACHE_KEYS = Object.freeze({
  APP_SETTINGS: 'qc:settings:global',
  RATE_LIMIT_PREFIX: 'qc:rl:',
});

export const QUEUE_NAMES = Object.freeze({
  ROUNDS: 'quizclash-rounds',
  CLOSE_ROUND: 'closeRound',
  ADVANCE_ROUND: 'advanceRound',
});

export const COLLECTION_NAMES = Object.freeze({
  USERS: 'users',
  ROOMS: 'rooms',
  ROOM_PLAYERS: 'roomPlayers',
  ROUNDS: 'rounds',
  QUESTIONS: 'questions',
  QUESTION_ANSWERS: 'questionAnswers',
  SUBMISSIONS: 'submissions',
  CHAT_MESSAGES: 'chatMessages',
  WRONG_QUESTIONS: 'wrongQuestions',
  REFRESH_TOKENS: 'refreshTokens',
  AI_USAGE: 'aiUsage',
  APP_SETTINGS: 'appSettings',
  TOPICS: 'topics',
  REPORTS: 'reports',
  AUDIT_LOGS: 'auditLogs',
});

export const ROOM_CODE_ALPHABET = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';
export const ROOM_CODE_LENGTH = 6;
