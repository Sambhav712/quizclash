import mongoose from 'mongoose';
import { asyncHandler } from '../utils/asyncHandler.js';

export function createConfigController(settingsService) {
  return {
    getHealth: (_req, res) => {
      res.json({ status: 'ok', uptime: process.uptime() });
    },

    getReady: (_req, res) => {
      const dbReady = mongoose.connection.readyState === 1;
      res.status(dbReady ? 200 : 503).json({
        status: dbReady ? 'ready' : 'not_ready',
        mongo: dbReady ? 'up' : 'down',
      });
    },

    getPublicConfig: asyncHandler(async (_req, res) => {
      const config = await settingsService.getPublicConfig();
      res.json({ data: config });
    }),
  };
}

