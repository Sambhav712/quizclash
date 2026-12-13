import { Router } from 'express';
import { authenticate } from '../middleware/authenticate.middleware.js';
import { requireRole } from '../middleware/authorize.middleware.js';
import { rateLimit } from '../middleware/rateLimit.middleware.js';
import { ROLES } from '../constants/game.constants.js';
import { API_ROUTES } from '../constants/routes.constants.js';

import { createAdminQuestionRoutes } from './adminQuestion.routes.js';
import { createAdminTopicRoutes } from './adminTopic.routes.js';
import { createAdminSettingsRoutes } from './adminSettings.routes.js';
import { createAdminUserRoutes } from './adminUser.routes.js';
import { createAdminRoomRoutes } from './adminRoom.routes.js';
import { createAdminReportRoutes } from './adminReport.routes.js';
import { createAdminAnalyticsRoutes } from './adminAnalytics.routes.js';
import { createAdminAuditRoutes } from './adminAudit.routes.js';

export function createAdminRoutes(adminController) {
  const router = Router();
  const adminLimiter = rateLimit({ keyPrefix: 'admin', windowMs: 60_000, max: 120 });

  // Authentication, role check, and rate limiting applied once at admin router level
  router.use(authenticate, requireRole(ROLES.ADMIN, ROLES.MODERATOR), adminLimiter);

  router.use(API_ROUTES.ADMIN_QUESTIONS_BASE, createAdminQuestionRoutes(adminController));
  router.use(API_ROUTES.ADMIN_TOPICS_BASE, createAdminTopicRoutes(adminController));
  router.use(API_ROUTES.ADMIN_SETTINGS_BASE, createAdminSettingsRoutes(adminController));
  router.use(API_ROUTES.ADMIN_USERS_BASE, createAdminUserRoutes(adminController));
  router.use(API_ROUTES.ADMIN_ROOMS_BASE, createAdminRoomRoutes(adminController));
  router.use(API_ROUTES.ADMIN_REPORTS_BASE, createAdminReportRoutes(adminController));
  router.use(API_ROUTES.ADMIN_ANALYTICS_BASE, createAdminAnalyticsRoutes(adminController));
  router.use(API_ROUTES.ADMIN_AUDIT_BASE, createAdminAuditRoutes(adminController));

  return router;
}

