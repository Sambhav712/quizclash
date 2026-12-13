import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { AuthError } from '../utils/AppError.js';

export function verifyAccessToken(token) {
  return jwt.verify(token, env.JWT_ACCESS_SECRET, {
    algorithms: ['HS256'],
    issuer: env.JWT_ISSUER,
    audience: env.JWT_AUDIENCE,
  });
}

export function authenticate(req, _res, next) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return next(new AuthError('Missing or invalid authorization header'));
  }

  const token = header.slice(7).trim();
  try {
    const payload = verifyAccessToken(token);
    req.user = {
      id: payload.sub,
      publicId: payload.publicId,
      username: payload.username,
      role: payload.role,
    };
    return next();
  } catch {
    return next(new AuthError('Invalid or expired access token'));
  }
}

