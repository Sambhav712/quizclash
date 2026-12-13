export const ROUTES = Object.freeze({
  HOME: '/',
  LOGIN: '/login',
  SIGNUP: '/signup',
  FORGOT_PASSWORD: '/forgot-password',
  RESET_PASSWORD: '/reset-password',
  VERIFY_EMAIL: '/verify-email',

  DASHBOARD: '/',
  SOLO_SETUP: '/solo',
  LOBBY: '/room/:id/lobby',
  GAME: '/room/:id/game',
  RESULT: '/room/:id/result',
  REPORT: '/room/:id/report',
  WRONG_QUESTIONS: '/wrong-questions',
  FRIENDS: '/friends',
  PROFILE: '/profile',
  PUBLIC_PROFILE: '/u/:username',
  LEADERBOARD: '/leaderboard',

  ADMIN_ROOT: '/admin',
  ADMIN_QUESTIONS: '/admin/questions',
  ADMIN_TOPICS: '/admin/topics',
  ADMIN_SETTINGS: '/admin/settings',
  ADMIN_USERS: '/admin/users',
  ADMIN_ROOMS: '/admin/rooms',
  ADMIN_REPORTS: '/admin/reports',
  ADMIN_AUDIT: '/admin/audit',

  FORBIDDEN: '/403',
  ERROR: '/error',
  MAINTENANCE: '/maintenance',
  LEGAL_PRIVACY: '/legal/privacy',
  LEGAL_TERMS: '/legal/terms',
  LEGAL_COOKIES: '/legal/cookies',
});

export function buildLobbyPath(roomId) {
  return ROUTES.LOBBY.replace(':id', roomId);
}

export function buildGamePath(roomId) {
  return ROUTES.GAME.replace(':id', roomId);
}

export function buildResultPath(roomId) {
  return ROUTES.RESULT.replace(':id', roomId);
}

export function buildReportPath(roomId) {
  return ROUTES.REPORT.replace(':id', roomId);
}

export function buildPublicProfilePath(username) {
  return ROUTES.PUBLIC_PROFILE.replace(':username', encodeURIComponent(username));
}
