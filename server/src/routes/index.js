import { Router } from 'express';
import { env } from '../config/env.js';
import { API_ROUTES } from '../constants/routes.constants.js';

import { createAuthController } from '../controllers/auth.controller.js';
import { createUserController } from '../controllers/user.controller.js';
import { createRoomController } from '../controllers/room.controller.js';
import { createSoloController } from '../controllers/solo.controller.js';
import { createWrongQuestionController } from '../controllers/wrongQuestion.controller.js';
import { createAdminController } from '../controllers/admin.controller.js';
import { createConfigController } from '../controllers/config.controller.js';
import { createReportController } from '../controllers/report.controller.js';
import { createSocialController } from '../controllers/social.controller.js';

import { createAuthRoutes } from './auth.routes.js';
import { createUserRoutes } from './user.routes.js';
import { createRoomRoutes } from './room.routes.js';
import { createSoloRoutes } from './solo.routes.js';
import { createWrongQuestionRoutes } from './wrongQuestion.routes.js';
import { createAdminRoutes } from './admin.routes.js';
import { createConfigRoutes } from './config.routes.js';
import { createReportRoutes } from './report.routes.js';
import { createSocialRoutes } from './social.routes.js';

export function createRootRouter(container) {
  const root = Router();
  const api = Router();

  const configController = createConfigController(container.services.settingsService);
  root.get(API_ROUTES.HEALTH, configController.getHealth);
  root.get(API_ROUTES.READY, configController.getReady);

  const authController = createAuthController(container.services.authService);
  const userController = createUserController(
    container.repos.userRepo,
    container.services.authService
  );
  const roomController = createRoomController({
    roomService: container.services.roomService,
    gameEngine: container.services.gameEngine,
    summaryService: container.services.summaryService,
    chatService: container.services.chatService,
    emailService: container.services.emailService,
    userRepo: container.repos.userRepo,
  });
  const soloController = createSoloController({
    roomService: container.services.roomService,
    gameEngine: container.services.gameEngine,
    aiClient: container.services.aiClient,
    questionRepo: container.repos.questionRepo,
    roomRepo: container.repos.roomRepo,
  });
  const wrongQuestionController = createWrongQuestionController(
    container.services.wrongQuestionService
  );
  const adminController = createAdminController(
    container.services.adminService,
    container.services.auditService
  );
  const reportController = createReportController();
  const socialController = createSocialController(
    container.services.socialService,
    container.services.roomService
  );

  api.use(createConfigRoutes(configController));
  api.use(API_ROUTES.AUTH_BASE, createAuthRoutes(authController));
  api.use(createUserRoutes(userController));
  api.use(API_ROUTES.SOCIAL_BASE, createSocialRoutes(socialController));
  api.use(API_ROUTES.ROOMS_BASE, createRoomRoutes(roomController));
  api.use(API_ROUTES.SOLO_BASE, createSoloRoutes(soloController));
  api.use(API_ROUTES.WRONG_QUESTIONS_BASE, createWrongQuestionRoutes(wrongQuestionController));
  api.use(API_ROUTES.REPORTS_BASE, createReportRoutes(reportController));
  api.use(API_ROUTES.ADMIN_BASE, createAdminRoutes(adminController));

  root.use(env.API_BASE_PATH, api);
  return root;
}
