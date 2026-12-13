import { Router } from 'express';
import { authenticate } from '../middleware/authenticate.middleware.js';
import { API_ROUTES } from '../constants/routes.constants.js';

export function createUserRoutes(userController) {
  const router = Router();
  router.get(API_ROUTES.USER_ME, authenticate, userController.getMe);
  router.patch(API_ROUTES.USER_ME, authenticate, userController.updateMe);
  router.patch(API_ROUTES.USER_PASSWORD, authenticate, userController.changePassword);
  router.delete(API_ROUTES.USER_ME, authenticate, userController.deleteMe);
  router.get(API_ROUTES.USER_HISTORY, authenticate, userController.getHistory);
  return router;
}
