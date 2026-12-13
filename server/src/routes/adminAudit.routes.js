import { Router } from 'express';
import { API_ROUTES } from '../constants/routes.constants.js';

export function createAdminAuditRoutes(adminController) {
  const router = Router();
  router.get(API_ROUTES.ADMIN_AUDIT_LIST, adminController.listAuditLogs);
  return router;
}

