export const API_ROUTES = Object.freeze({
  HEALTH: '/healthz',
  READY: '/readyz',
  CONFIG: '/config',

  AUTH_BASE: '/auth',
  AUTH_SIGNUP: '/signup',
  AUTH_LOGIN: '/login',
  AUTH_REFRESH: '/refresh',
  AUTH_LOGOUT: '/logout',
  AUTH_FORGOT_PASSWORD: '/forgot-password',
  AUTH_RESET_PASSWORD: '/reset-password',
  AUTH_VERIFY_EMAIL: '/verify-email',
  AUTH_RESEND_VERIFICATION: '/resend-verification',
  AUTH_SUGGEST_USERNAMES: '/suggest-usernames',

  USER_ME: '/me',

  SOCIAL_BASE: '/social',
  SOCIAL_SEARCH: '/search',
  SOCIAL_FRIENDS: '/friends',
  SOCIAL_REQUESTS: '/requests',
  SOCIAL_REQUEST_ACCEPT: '/requests/:id/accept',
  SOCIAL_REQUEST_REJECT: '/requests/:id/reject',
  SOCIAL_FRIEND_REMOVE: '/friends/:userId',
  SOCIAL_LEADERBOARD: '/leaderboard',
  SOCIAL_ROOM_INVITES: '/room-invites',
  SOCIAL_ROOM_INVITE_ACCEPT: '/room-invites/:id/accept',
  SOCIAL_ROOM_INVITE_DECLINE: '/room-invites/:id/decline',
  SOCIAL_PUBLIC_PROFILE: '/users/:username',

  ROOMS_BASE: '/rooms',
  ROOMS_CREATE: '/',
  ROOMS_JOIN: '/join',
  ROOMS_STATE: '/:id/state',
  ROOMS_SETTINGS: '/:id/settings',
  ROOMS_START: '/:id/start',
  ROOMS_KICK: '/:id/kick/:userId',
  ROOMS_REPORT: '/:id/report',

  SOLO_BASE: '/solo',
  SOLO_START: '/',

  WRONG_QUESTIONS_BASE: '/wrong-questions',
  WRONG_QUESTIONS_LIST: '/',
  WRONG_QUESTIONS_ONE: '/:id',
  WRONG_QUESTIONS_MASTER: '/:id/master',
  WRONG_QUESTIONS_VARIATION: '/:id/variation',

  REPORTS_BASE: '/reports',
  REPORTS_CREATE: '/',

  ADMIN_BASE: '/admin',
  ADMIN_QUESTIONS_BASE: '/questions',
  ADMIN_QUESTIONS_LIST: '/',
  ADMIN_QUESTIONS_CREATE: '/',
  ADMIN_QUESTIONS_IMPORT: '/import',
  ADMIN_QUESTIONS_UPLOAD_PDF: '/upload-pdf',
  ADMIN_QUESTIONS_ONE: '/:id',
  ADMIN_QUESTIONS_STATUS: '/:id/status',

  ADMIN_TOPICS_BASE: '/topics',
  ADMIN_TOPICS_LIST: '/',
  ADMIN_TOPICS_CREATE: '/',
  ADMIN_TOPICS_ONE: '/:id',

  ADMIN_SETTINGS_BASE: '/settings',
  ADMIN_SETTINGS_GET: '/',
  ADMIN_SETTINGS_UPDATE: '/',

  ADMIN_USERS_BASE: '/users',
  ADMIN_USERS_LIST: '/',
  ADMIN_USERS_BAN: '/:id/ban',
  ADMIN_USERS_ROLE: '/:id/role',
  ADMIN_USERS_ACTIVITY: '/:id/activity',

  ADMIN_ROOMS_BASE: '/rooms',
  ADMIN_ROOMS_LIST: '/',
  ADMIN_ROOMS_END: '/:id/end',
  ADMIN_ROOMS_REMOVE_PLAYER: '/:id/players/:userId',

  ADMIN_REPORTS_BASE: '/reports',
  ADMIN_REPORTS_LIST: '/',
  ADMIN_REPORTS_RESOLVE: '/:id',

  ADMIN_ANALYTICS_BASE: '/analytics',
  ADMIN_ANALYTICS_OVERVIEW: '/',

  ADMIN_AUDIT_BASE: '/audit-logs',
  ADMIN_AUDIT_LIST: '/',
});

