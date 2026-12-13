import { Router } from 'express';
import { API_ROUTES } from '../constants/routes.constants.js';
import { validate } from '../middleware/validate.middleware.js';
import { adminTopicSchema } from '../validators/admin.schema.js';

export function createAdminTopicRoutes(adminController) {
  const router = Router();

  router.get(API_ROUTES.ADMIN_TOPICS_LIST, adminController.listTopics);
  router.post(API_ROUTES.ADMIN_TOPICS_CREATE, validate(adminTopicSchema), adminController.createTopic);
  router.put(API_ROUTES.ADMIN_TOPICS_ONE, validate(adminTopicSchema), adminController.updateTopic);
  router.delete(API_ROUTES.ADMIN_TOPICS_ONE, adminController.deleteTopic);

  return router;
}

