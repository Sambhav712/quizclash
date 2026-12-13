import { Router } from 'express';
import { authenticate } from '../middleware/authenticate.middleware.js';
import { API_ROUTES } from '../constants/routes.constants.js';

export function createWrongQuestionRoutes(wrongQuestionController) {
  const router = Router();
  router.use(authenticate);

  router.get(API_ROUTES.WRONG_QUESTIONS_LIST, wrongQuestionController.list);
  router.get(API_ROUTES.WRONG_QUESTIONS_ONE, wrongQuestionController.getOne);
  router.post(API_ROUTES.WRONG_QUESTIONS_MASTER, wrongQuestionController.markMastered);
  router.post(API_ROUTES.WRONG_QUESTIONS_VARIATION, wrongQuestionController.generateVariation);

  return router;
}
