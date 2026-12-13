export const ROLES = Object.freeze({
  USER: 'user',
  MODERATOR: 'moderator',
  ADMIN: 'admin',
});

export const ROOM_STATUSES = Object.freeze({
  LOBBY: 'lobby',
  LIVE: 'live',
  FINISHED: 'finished',
});

export const QUESTION_STATUSES = Object.freeze({
  DRAFT: 'draft',
  PUBLISHED: 'published',
  ARCHIVED: 'archived',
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
