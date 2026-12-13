import { Router } from 'express';
import { API_ROUTES } from '../constants/routes.constants.js';
import { validate } from '../middleware/validate.middleware.js';
import { adminResolveReportSchema } from '../validators/admin.schema.js';

export function createAdminReportRoutes(adminController) {
  const router = Router();

  router.get(API_ROUTES.ADMIN_REPORTS_LIST, adminController.listReports);
  router.patch(
    API_ROUTES.ADMIN_REPORTS_RESOLVE,
    validate(adminResolveReportSchema),
    adminController.resolveReport
  );

  return router;
}

