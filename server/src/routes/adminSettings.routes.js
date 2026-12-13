import { Router } from 'express';
import { API_ROUTES } from '../constants/routes.constants.js';
import { validate } from '../middleware/validate.middleware.js';
import { adminSettingsSchema } from '../validators/admin.schema.js';

export function createAdminSettingsRoutes(adminController) {
  const router = Router();

  router.get(API_ROUTES.ADMIN_SETTINGS_GET, adminController.getSettings);
  router.put(
    API_ROUTES.ADMIN_SETTINGS_UPDATE,
    validate(adminSettingsSchema),
    adminController.updateSettings
  );

  return router;
}

