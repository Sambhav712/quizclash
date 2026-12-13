import { Router } from 'express';
import { validate } from '../middleware/validate.middleware.js';
import { rateLimit } from '../middleware/rateLimit.middleware.js';
import {
  forgotPasswordSchema,
  loginSchema,
  resetPasswordSchema,
  signupSchema,
  suggestUsernamesSchema,
  verifyEmailSchema,
} from '../validators/auth.schema.js';
import { API_ROUTES } from '../constants/routes.constants.js';

export function createAuthRoutes(authController) {
  const router = Router();
  const authLimiter = rateLimit({ keyPrefix: 'auth', windowMs: 60_000, max: 15 });

  router.post(API_ROUTES.AUTH_SIGNUP, authLimiter, validate(signupSchema), authController.signup);
  router.post(API_ROUTES.AUTH_LOGIN, authLimiter, validate(loginSchema), authController.login);
  router.post(API_ROUTES.AUTH_REFRESH, authLimiter, authController.refresh);
  router.post(API_ROUTES.AUTH_LOGOUT, authController.logout);
  router.post(
    API_ROUTES.AUTH_FORGOT_PASSWORD,
    authLimiter,
    validate(forgotPasswordSchema),
    authController.forgotPassword
  );
  router.post(
    API_ROUTES.AUTH_RESET_PASSWORD,
    authLimiter,
    validate(resetPasswordSchema),
    authController.resetPassword
  );
  router.post(
    API_ROUTES.AUTH_VERIFY_EMAIL,
    authLimiter,
    validate(verifyEmailSchema),
    authController.verifyEmail
  );
  router.post(
    API_ROUTES.AUTH_RESEND_VERIFICATION,
    authLimiter,
    validate(forgotPasswordSchema),
    authController.resendVerification
  );
  router.post(
    API_ROUTES.AUTH_SUGGEST_USERNAMES,
    authLimiter,
    validate(suggestUsernamesSchema),
    authController.suggestUsernames
  );

  return router;
}
