import { getRedis } from '../config/redis.js';
import { RateLimitError } from '../utils/AppError.js';
import { env } from '../config/env.js';
import { CACHE_KEYS } from '../constants/game.constants.js';

const memoryBuckets = new Map();

export function rateLimit({ keyPrefix, windowMs, max, skipInTest = true }) {
  return async (req, _res, next) => {
    if (skipInTest && env.NODE_ENV === 'test') {
      return next();
    }

    const identity = req.user?.id || req.ip || 'anonymous';
    const key = `${CACHE_KEYS.RATE_LIMIT_PREFIX}${keyPrefix}:${identity}`;
    const redis = getRedis();

    if (redis) {
      try {
        const count = await redis.incr(key);
        if (count === 1) {
          await redis.pexpire(key, windowMs);
        }
        if (count > max) {
          return next(new RateLimitError());
        }
        return next();
      } catch {
        // Fall through to memory limiter on transient Redis error
      }
    }

    const now = Date.now();
    const entry = memoryBuckets.get(key);
    if (!entry || entry.resetAt <= now) {
      memoryBuckets.set(key, { count: 1, resetAt: now + windowMs });
      return next();
    }
    entry.count += 1;
    if (entry.count > max) {
      return next(new RateLimitError());
    }
    return next();
  };
}
