import http from 'node:http';
import { env } from './config/env.js';
import { connectDb, disconnectDb } from './config/db.js';
import { initRedis, closeRedis } from './config/redis.js';
import { logger } from './config/logger.js';
import { createApp } from './app.js';
import { initSocketServer } from './sockets/index.js';
import { initQueues } from './jobs/queues.js';
import { startWorker } from './jobs/worker.js';

async function bootstrap() {
  await connectDb();
  await initRedis();
  initQueues();

  const { app, container } = createApp();
  const httpServer = http.createServer(app);
  const io = initSocketServer(httpServer, container);
  const worker = startWorker(container.services.gameEngine);

  httpServer.listen(env.PORT, '0.0.0.0', () => {
    logger.info({ port: env.PORT, env: env.NODE_ENV }, 'QuizClash server listening');
  });

  async function shutdown(signal) {
    logger.info({ signal }, 'Graceful shutdown initiated');
    httpServer.close(async () => {
      container.services.scheduler.clearAllTimers();
      if (worker) await worker.close();
      await io.close();
      await closeRedis();
      await disconnectDb();
      logger.info('Shutdown complete');
      process.exit(0);
    });
  }

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
}

bootstrap().catch((err) => {
  logger.error({ err: err.message }, 'Failed to start server');
  process.exit(1);
});

