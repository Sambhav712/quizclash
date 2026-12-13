export const SOCKET_EVENTS = Object.freeze({
  ROOM_JOIN: 'room:join',
  ROOM_LEAVE: 'room:leave',
  ROOM_SNAPSHOT: 'room:snapshot',
  ROOM_HOST_CHANGED: 'room:host_changed',

  GAME_ANSWER: 'game:answer',
  GAME_QUESTION: 'game:question',
  GAME_WRONG: 'game:wrong',
  GAME_WINNER: 'game:winner',
  GAME_REVEAL: 'game:reveal',
  GAME_SCOREBOARD: 'game:scoreboard',
  GAME_FINISHED: 'game:finished',

  CHAT_SEND: 'chat:send',
  CHAT_HELP: 'chat:help',
  CHAT_MESSAGE: 'chat:message',
  HELP_REQUEST: 'help:request',

  E2EE_PUBKEY: 'e2ee:pubkey',
  E2EE_WRAPPED_KEY: 'e2ee:wrapped_key',
  E2EE_KEY_ROTATE: 'e2ee:key_rotate',

  VIDEO_STATE: 'video:state',
  VIDEO_OFFER: 'video:offer',
  VIDEO_ANSWER: 'video:answer',
  VIDEO_ICE: 'video:ice',

  PRESENCE_VISIBILITY: 'presence:visibility',
  PLAYER_WARNING: 'player:warning',
  PLAYER_OUT: 'player:out',
});

