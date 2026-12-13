import { Router } from 'express';
import { authenticate } from '../middleware/authenticate.middleware.js';
import { requireRoomHost, requireRoomMember } from '../middleware/authorize.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import { rateLimit } from '../middleware/rateLimit.middleware.js';
import {
  createRoomSchema,
  joinRoomSchema,
  updateRoomSettingsSchema,
} from '../validators/room.schema.js';
import { API_ROUTES } from '../constants/routes.constants.js';

export function createRoomRoutes(roomController) {
  const router = Router();
  const roomLimiter = rateLimit({ keyPrefix: 'rooms', windowMs: 60_000, max: 30 });

  router.use(authenticate);

  router.post(API_ROUTES.ROOMS_CREATE, roomLimiter, validate(createRoomSchema), roomController.createRoom);
  router.post(API_ROUTES.ROOMS_JOIN, roomLimiter, validate(joinRoomSchema), roomController.joinRoom);
  router.get(API_ROUTES.ROOMS_STATE, requireRoomMember, roomController.getState);
  router.patch(
    API_ROUTES.ROOMS_SETTINGS,
    requireRoomHost,
    validate(updateRoomSettingsSchema),
    roomController.updateSettings
  );
  router.post(API_ROUTES.ROOMS_START, requireRoomHost, roomController.startRoom);
  router.post(API_ROUTES.ROOMS_KICK, requireRoomHost, roomController.kickPlayer);
  router.get(API_ROUTES.ROOMS_REPORT, requireRoomMember, roomController.getReport);
  router.post(API_ROUTES.ROOMS_REPORT_EMAIL, requireRoomMember, roomController.emailReport);

  return router;
}
