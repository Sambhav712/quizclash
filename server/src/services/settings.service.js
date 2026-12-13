import { AppSettings } from '../models/appSettings.model.js';
import { Topic } from '../models/topic.model.js';
import { CACHE_KEYS } from '../constants/game.constants.js';
import { getRedis } from '../config/redis.js';
import { env } from '../config/env.js';

function getIceServersFromEnv() {
  const defaults = [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
  ];
  if (!env.WEBRTC_ICE_SERVERS_JSON) return defaults;
  try {
    const parsed = JSON.parse(env.WEBRTC_ICE_SERVERS_JSON);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return [...defaults, ...parsed];
    }
  } catch {
    // Ignore malformed JSON
  }
  return defaults;
}

export class SettingsService {
  constructor() {
    this.memoryCache = null;
  }

  async getSettings() {
    if (this.memoryCache) return this.memoryCache;

    const redis = getRedis();
    if (redis) {
      try {
        const cached = await redis.get(CACHE_KEYS.APP_SETTINGS);
        if (cached) {
          this.memoryCache = JSON.parse(cached);
          return this.memoryCache;
        }
      } catch {
        // Ignore cache read error
      }
    }

    let doc = await AppSettings.findOne({ key: 'global' }).lean();
    if (!doc) {
      // Create an empty/default structural settings document on a fresh DB (no hardcoded questions/topics)
      doc = (await AppSettings.create({ key: 'global' })).toObject();
    }

    this.memoryCache = doc;
    if (redis) {
      try {
        await redis.set(CACHE_KEYS.APP_SETTINGS, JSON.stringify(doc), 'EX', 300);
      } catch {
        // Ignore cache write error
      }
    }

    return doc;
  }

  async updateSettings(updates) {
    const doc = await AppSettings.findOneAndUpdate(
      { key: 'global' },
      { $set: updates },
      { upsert: true, new: true }
    ).lean();

    await this.invalidateCache(doc);
    return doc;
  }

  async invalidateCache(newDoc = null) {
    this.memoryCache = newDoc;
    const redis = getRedis();
    if (redis) {
      try {
        if (newDoc) {
          await redis.set(CACHE_KEYS.APP_SETTINGS, JSON.stringify(newDoc), 'EX', 300);
        } else {
          await redis.del(CACHE_KEYS.APP_SETTINGS);
        }
      } catch {
        // Ignore cache invalidation error
      }
    }
  }

  async getPublicConfig() {
    const [settings, topics] = await Promise.all([
      this.getSettings(),
      Topic.find({ isActive: true }).sort({ category: 1, name: 1 }).lean(),
    ]);

    return {
      topics: topics.map((t) => ({
        id: String(t._id),
        name: t.name,
        slug: t.slug,
        category: t.category,
        subcategory: t.subcategory,
        tags: t.tags,
      })),
      difficulties: settings.difficulties || [],
      questionCountOptions: settings.game?.questionCountOptions || [],
      defaultQuestionCount: settings.game?.defaultQuestionCount || 5,
      maxPlayersPerRoom: settings.game?.maxPlayersPerRoom || 20,
      featureFlags: settings.featureFlags || {},
      announcementText: settings.announcementText || '',
      playerColors: settings.playerColors || [],
      iceServers: getIceServersFromEnv(),
    };
  }
}

