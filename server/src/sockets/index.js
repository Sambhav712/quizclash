import { Server } from 'socket.io';
import { createAdapter } from '@socket.io/redis-adapter';
import { env } from '../config/env.js';
import { getRedis, isRedisAvailable } from '../config/redis.js';
import { logger } from '../config/logger.js';
import { socketAuthMiddleware } from './socketAuth.js';
import { registerGameHandlers } from './game.handlers.js';
import { registerChatHandlers } from './chat.handlers.js';
import { registerPresenceHandlers } from './presence.handlers.js';
import { registerVideoHandlers } from './video.handlers.js';

export function initSocketServer(httpServer, container) {
  const io = new Server(httpServer, {
    cors: {
      origin: env.CLIENT_ORIGIN,
      credentials: true,
    },
    maxHttpBufferSize: 64 * 1024,
  });

  const redis = getRedis();
  if (redis && isRedisAvailable()) {
    const pubClient = redis.duplicate();
    const subClient = redis.duplicate();
    io.adapter(createAdapter(pubClient, subClient));
    logger.info('Socket.IO Redis adapter enabled');
  }

  io.use(socketAuthMiddleware);

  io.on('connection', (socket) => {
    registerGameHandlers(io, socket, {
      gameEngine: container.services.gameEngine,
      roomPlayerRepo: container.repos.roomPlayerRepo,
      chatService: container.services.chatService,
    });
    registerChatHandlers(io, socket, {
      chatService: container.services.chatService,
      roomPlayerRepo: container.repos.roomPlayerRepo,
      userRepo: container.repos.userRepo,
    });
    registerPresenceHandlers(io, socket, {
      presenceService: container.services.presenceService,
      roomRepo: container.repos.roomRepo,
      roomService: container.services.roomService,
      gameEngine: container.services.gameEngine,
      settingsService: container.services.settingsService,
    });
    registerVideoHandlers(io, socket, {
      roomPlayerRepo: container.repos.roomPlayerRepo,
    });
  });

  container.services.gameEngine.attachIo(io);
  return io;
}

