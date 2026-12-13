import { Router } from 'express';
import { API_ROUTES } from '../constants/routes.constants.js';

export function createAdminAnalyticsRoutes(adminController) {
  const router = Router();
  router.get(API_ROUTES.ADMIN_ANALYTICS_OVERVIEW, adminController.getAnalytics);
  return router;
}

