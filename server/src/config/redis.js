import Redis from 'ioredis';
import { env } from './env.js';
import { logger } from './logger.js';

let redisClient = null;
let redisAvailable = false;

export async function initRedis() {
  if (!env.REDIS_URL || env.NODE_ENV === 'test') {
    redisAvailable = false;
    return null;
  }

  const client = new Redis(env.REDIS_URL, {
    maxRetriesPerRequest: null,
    enableReadyCheck: true,
    lazyConnect: true,
    retryStrategy: () => null, // Fail fast on startup if Redis isn't running locally
  });

  client.on('error', () => {
    // Handled by connect catch below
  });

  try {
    await client.connect();
    redisClient = client;
    redisAvailable = true;
    logger.info('Redis connected');
    return redisClient;
  } catch (err) {
    client.disconnect();
    logger.warn({ err: err.message }, 'Redis unavailable, using in-memory fallback');
    redisClient = null;
    redisAvailable = false;
    return null;
  }
}

export function getRedis() {
  return redisAvailable ? redisClient : null;
}

export function isRedisAvailable() {
  return redisAvailable;
}

export async function closeRedis() {
  if (redisClient) {
    await redisClient.quit();
    redisClient = null;
    redisAvailable = false;
  }
}
