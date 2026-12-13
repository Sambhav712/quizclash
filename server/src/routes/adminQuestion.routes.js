import { Router } from 'express';
import { API_ROUTES } from '../constants/routes.constants.js';
import { validate } from '../middleware/validate.middleware.js';
import { uploadSinglePdf, verifyPdfMagicBytes } from '../middleware/upload.middleware.js';
import {
  adminBulkImportSchema,
  adminQuestionSchema,
  adminQuestionStatusSchema,
} from '../validators/admin.schema.js';

export function createAdminQuestionRoutes(adminController) {
  const router = Router();

  router.get(API_ROUTES.ADMIN_QUESTIONS_LIST, adminController.listQuestions);
  router.post(
    API_ROUTES.ADMIN_QUESTIONS_CREATE,
    validate(adminQuestionSchema),
    adminController.createQuestion
  );
  router.post(
    API_ROUTES.ADMIN_QUESTIONS_IMPORT,
    validate(adminBulkImportSchema),
    adminController.bulkImportQuestions
  );
  router.post(
    API_ROUTES.ADMIN_QUESTIONS_UPLOAD_PDF,
    uploadSinglePdf,
    verifyPdfMagicBytes,
    adminController.uploadPdfQuestions
  );
  router.put(
    API_ROUTES.ADMIN_QUESTIONS_ONE,
    validate(adminQuestionSchema),
    adminController.updateQuestion
  );
  router.patch(
    API_ROUTES.ADMIN_QUESTIONS_STATUS,
    validate(adminQuestionStatusSchema),
    adminController.updateQuestionStatus
  );
  router.delete(API_ROUTES.ADMIN_QUESTIONS_ONE, adminController.deleteQuestion);

  return router;
}

