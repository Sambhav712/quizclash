import { Queue } from 'bullmq';
import { getRedis, isRedisAvailable } from '../config/redis.js';
import { logger } from '../config/logger.js';
import { QUEUE_NAMES } from '../constants/game.constants.js';

let roundQueue = null;
const inMemoryTimers = new Map();

export function initQueues() {
  const redis = getRedis();
  if (redis && isRedisAvailable()) {
    roundQueue = new Queue(QUEUE_NAMES.ROUNDS, { connection: redis });
    logger.info('BullMQ round queue initialized');
  }
  return roundQueue;
}

export class RoundScheduler {
  constructor() {
    this.gameEngine = null;
  }

  attachEngine(gameEngine) {
    this.gameEngine = gameEngine;
  }

  async scheduleCloseRound(roomId, questionIndex, delayMs) {
    const jobId = `${QUEUE_NAMES.CLOSE_ROUND}:${roomId}:${questionIndex}`;
    if (roundQueue) {
      await roundQueue.add(
        QUEUE_NAMES.CLOSE_ROUND,
        { roomId, questionIndex },
        { delay: delayMs, jobId, removeOnComplete: true, removeOnFail: 100 }
      );
      return;
    }

    this.clearTimer(jobId);
    const timer = setTimeout(() => {
      inMemoryTimers.delete(jobId);
      if (this.gameEngine) {
        this.gameEngine.closeRoundOnTimeout(roomId, questionIndex).catch((err) => {
          logger.error({ err: err.message, roomId, questionIndex }, 'In-memory closeRound failed');
        });
      }
    }, delayMs);
    if (timer.unref) timer.unref();
    inMemoryTimers.set(jobId, timer);
  }

  async scheduleAdvanceRound(roomId, questionIndex, delayMs) {
    const jobId = `${QUEUE_NAMES.ADVANCE_ROUND}:${roomId}:${questionIndex}`;
    if (roundQueue) {
      await roundQueue.add(
        QUEUE_NAMES.ADVANCE_ROUND,
        { roomId, questionIndex },
        { delay: delayMs, jobId, removeOnComplete: true, removeOnFail: 100 }
      );
      return;
    }

    this.clearTimer(jobId);
    const timer = setTimeout(() => {
      inMemoryTimers.delete(jobId);
      if (this.gameEngine) {
        this.gameEngine.advanceRound(roomId, questionIndex).catch((err) => {
          logger.error({ err: err.message, roomId, questionIndex }, 'In-memory advanceRound failed');
        });
      }
    }, delayMs);
    if (timer.unref) timer.unref();
    inMemoryTimers.set(jobId, timer);
  }

  clearTimer(jobId) {
    const existing = inMemoryTimers.get(jobId);
    if (existing) {
      clearTimeout(existing);
      inMemoryTimers.delete(jobId);
    }
  }

  clearAllTimers() {
    for (const timer of inMemoryTimers.values()) {
      clearTimeout(timer);
    }
    inMemoryTimers.clear();
  }
}
