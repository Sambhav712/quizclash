import { Worker } from 'bullmq';
import { getRedis, isRedisAvailable } from '../config/redis.js';
import { logger } from '../config/logger.js';
import { QUEUE_NAMES } from '../constants/game.constants.js';
import { handleCloseRoundJob } from './closeRound.job.js';
import { handleAdvanceRoundJob } from './advanceRound.job.js';

export function startWorker(gameEngine) {
  const redis = getRedis();
  if (!redis || !isRedisAvailable()) {
    logger.info('Redis not available; using in-process timer fallback instead of BullMQ worker');
    return null;
  }

  const worker = new Worker(
    QUEUE_NAMES.ROUNDS,
    async (job) => {
      if (job.name === QUEUE_NAMES.CLOSE_ROUND) {
        return handleCloseRoundJob(gameEngine, job.data);
      }
      if (job.name === QUEUE_NAMES.ADVANCE_ROUND) {
        return handleAdvanceRoundJob(gameEngine, job.data);
      }
      return null;
    },
    { connection: redis }
  );

  worker.on('failed', (job, err) => {
    logger.error({ jobId: job?.id, name: job?.name, err: err.message }, 'BullMQ job failed');
  });

  logger.info('BullMQ worker started');
  return worker;
}

