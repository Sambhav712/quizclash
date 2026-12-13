import { Router } from 'express';
import { authenticate } from '../middleware/authenticate.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import { rateLimit } from '../middleware/rateLimit.middleware.js';
import { API_ROUTES } from '../constants/routes.constants.js';
import { createReportSchema } from '../validators/admin.schema.js';

export function createReportRoutes(reportController) {
  const router = Router();
  const reportLimiter = rateLimit({ keyPrefix: 'reports', windowMs: 60_000, max: 15 });

  router.post(
    API_ROUTES.REPORTS_CREATE,
    authenticate,
    reportLimiter,
    validate(createReportSchema),
    reportController.createReport
  );

  return router;
}

