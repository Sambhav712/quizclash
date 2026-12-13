import { Router } from 'express';
import { authenticate } from '../middleware/authenticate.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import { rateLimit } from '../middleware/rateLimit.middleware.js';
import { uploadSinglePdf, verifyPdfMagicBytes } from '../middleware/upload.middleware.js';
import { createSoloSchema } from '../validators/room.schema.js';
import { API_ROUTES } from '../constants/routes.constants.js';

export function createSoloRoutes(soloController) {
  const router = Router();
  const soloLimiter = rateLimit({ keyPrefix: 'solo', windowMs: 60_000, max: 20 });
  const pdfLimiter = rateLimit({ keyPrefix: 'solo-pdf', windowMs: 60_000, max: 5 });

  router.post(
    API_ROUTES.SOLO_START,
    authenticate,
    soloLimiter,
    validate(createSoloSchema),
    soloController.createAndStartSolo
  );
  router.post(
    API_ROUTES.SOLO_UPLOAD_PDF,
    authenticate,
    pdfLimiter,
    uploadSinglePdf,
    verifyPdfMagicBytes,
    soloController.createSoloFromPdf
  );
  return router;
}
