import { Router } from 'express';
import { API_ROUTES } from '../constants/routes.constants.js';

export function createConfigRoutes(configController) {
  const router = Router();
  router.get(API_ROUTES.CONFIG, configController.getPublicConfig);
  return router;
}

