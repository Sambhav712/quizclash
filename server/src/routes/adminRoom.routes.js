import { Router } from 'express';
import { API_ROUTES } from '../constants/routes.constants.js';

export function createAdminRoomRoutes(adminController) {
  const router = Router();

  router.get(API_ROUTES.ADMIN_ROOMS_LIST, adminController.listRooms);
  router.post(API_ROUTES.ADMIN_ROOMS_END, adminController.endRoom);
  router.delete(API_ROUTES.ADMIN_ROOMS_REMOVE_PLAYER, adminController.removePlayer);

  return router;
}

