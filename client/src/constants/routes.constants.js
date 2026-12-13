export const ROUTES = Object.freeze({
  LOGIN: '/login',
  SIGNUP: '/signup',
  DASHBOARD: '/',
  SOLO_SETUP: '/solo',
  LOBBY: '/room/:id/lobby',
  GAME: '/room/:id/game',
  RESULT: '/room/:id/result',
  WRONG_QUESTIONS: '/wrong-questions',

  ADMIN_ROOT: '/admin',
  ADMIN_QUESTIONS: '/admin/questions',
  ADMIN_TOPICS: '/admin/topics',
  ADMIN_SETTINGS: '/admin/settings',
  ADMIN_USERS: '/admin/users',
  ADMIN_ROOMS: '/admin/rooms',
  ADMIN_REPORTS: '/admin/reports',
  ADMIN_AUDIT: '/admin/audit',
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
