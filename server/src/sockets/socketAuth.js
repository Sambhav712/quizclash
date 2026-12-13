import { verifyAccessToken } from '../middleware/authenticate.middleware.js';

export function socketAuthMiddleware(socket, next) {
  const token = socket.handshake.auth?.token;
  if (!token) {
    return next(new Error('Authentication required'));
  }

  try {
    const payload = verifyAccessToken(token);
    socket.user = {
      id: payload.sub,
      publicId: payload.publicId,
      username: payload.username,
      role: payload.role,
    };
    return next();
  } catch {
    return next(new Error('Invalid or expired token'));
  }
}

