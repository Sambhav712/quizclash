import { Router } from 'express';
import { API_ROUTES } from '../constants/routes.constants.js';
import { validate } from '../middleware/validate.middleware.js';
import { adminBanUserSchema, adminRoleSchema } from '../validators/admin.schema.js';

export function createAdminUserRoutes(adminController) {
  const router = Router();

  router.get(API_ROUTES.ADMIN_USERS_LIST, adminController.listUsers);
  router.patch(API_ROUTES.ADMIN_USERS_BAN, validate(adminBanUserSchema), adminController.banUser);
  router.patch(API_ROUTES.ADMIN_USERS_ROLE, validate(adminRoleSchema), adminController.changeUserRole);
  router.get(API_ROUTES.ADMIN_USERS_ACTIVITY, adminController.getUserActivity);

  return router;
}

