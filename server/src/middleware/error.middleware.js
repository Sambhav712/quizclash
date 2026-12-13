import { AppError } from '../utils/AppError.js';
import { ERROR_CODES } from '../constants/error.codes.js';
import { logger } from '../config/logger.js';
import { env } from '../config/env.js';

export function errorMiddleware(err, req, res, _next) {
  if (err instanceof AppError) {
    return res.status(err.status).json({
      error: {
        code: err.code,
        message: err.message,
        ...(err.details ? { details: err.details } : {}),
      },
    });
  }

  // Mongoose duplicate key
  if (err?.code === 11000) {
    return res.status(409).json({
      error: {
        code: ERROR_CODES.CONFLICT,
        message: 'Resource already exists',
      },
    });
  }

  // Mongoose cast error (invalid ObjectId)
  if (err?.name === 'CastError') {
    return res.status(404).json({
      error: {
        code: ERROR_CODES.NOT_FOUND,
        message: 'Resource not found',
      },
    });
  }

  // Multer upload errors (e.g., file too large)
  if (err?.name === 'MulterError') {
    const message =
      err.code === 'LIMIT_FILE_SIZE'
        ? 'Uploaded file exceeds the maximum allowed size'
        : err.message || 'Invalid file upload';
    return res.status(400).json({
      error: {
        code: ERROR_CODES.VALIDATION,
        message,
      },
    });
  }

  logger.error(
    { err: err.message, stack: env.NODE_ENV === 'development' ? err.stack : undefined, path: req.path },
    'Unhandled error'
  );

  return res.status(500).json({
    error: {
      code: ERROR_CODES.INTERNAL,
      message: 'Internal server error',
    },
  });
}

