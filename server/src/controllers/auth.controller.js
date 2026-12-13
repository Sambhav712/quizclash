import { asyncHandler } from '../utils/asyncHandler.js';
import { env } from '../config/env.js';

const REFRESH_COOKIE_NAME = 'qc_refresh_token';

function getCookieOptions(cookiePath) {
  return {
    httpOnly: true,
    secure: env.COOKIE_SECURE,
    sameSite: env.COOKIE_SAMESITE,
    path: cookiePath,
    maxAge: env.REFRESH_TOKEN_TTL_DAYS * 24 * 60 * 60 * 1000,
  };
}

export function createAuthController(authService) {
  const cookiePath = authService.getAuthCookiePath();

  return {
    signup: asyncHandler(async (req, res) => {
      const { user, accessToken, refreshToken } = await authService.signup(
        req.body,
        req.get('user-agent') || ''
      );
      res.cookie(REFRESH_COOKIE_NAME, refreshToken, getCookieOptions(cookiePath));
      res.status(201).json({ data: { user, accessToken, refreshToken } });
    }),

    login: asyncHandler(async (req, res) => {
      const { user, accessToken, refreshToken } = await authService.login(
        req.body,
        req.get('user-agent') || ''
      );
      res.cookie(REFRESH_COOKIE_NAME, refreshToken, getCookieOptions(cookiePath));
      res.json({ data: { user, accessToken, refreshToken } });
    }),

    refresh: asyncHandler(async (req, res) => {
      const token = req.cookies?.[REFRESH_COOKIE_NAME] || req.body?.refreshToken;
      const { user, accessToken, refreshToken } = await authService.refresh(
        token,
        req.get('user-agent') || ''
      );
      res.cookie(REFRESH_COOKIE_NAME, refreshToken, getCookieOptions(cookiePath));
      res.json({ data: { user, accessToken, refreshToken } });
    }),

    logout: asyncHandler(async (req, res) => {
      const token = req.cookies?.[REFRESH_COOKIE_NAME] || req.body?.refreshToken;
      await authService.logout(token);
      res.clearCookie(REFRESH_COOKIE_NAME, { path: cookiePath });
      res.json({ data: { ok: true } });
    }),

    forgotPassword: asyncHandler(async (req, res) => {
      await authService.forgotPassword(req.body.email);
      res.json({ data: { ok: true } });
    }),

    resetPassword: asyncHandler(async (req, res) => {
      await authService.resetPassword(req.body);
      res.json({ data: { ok: true } });
    }),

    verifyEmail: asyncHandler(async (req, res) => {
      await authService.verifyEmail(req.body.token);
      res.json({ data: { ok: true } });
    }),

    resendVerification: asyncHandler(async (req, res) => {
      await authService.resendVerification(req.body.email);
      res.json({ data: { ok: true } });
    }),

    suggestUsernames: asyncHandler(async (req, res) => {
      const usernames = await authService.suggestUsernames(req.body.email);
      res.json({ data: { usernames } });
    }),
  };
}
