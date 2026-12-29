import { config } from '../config/env.js';

export function notFoundHandler(req, res) {
  res.status(404).json({
    success: false,
    message: `API Route not found: ${req.method} ${req.originalUrl}`
  });
}

export function centralizedErrorHandler(err, req, res, next) {
  // Prevent double reply if headers already sent
  if (res.headersSent) {
    return next(err);
  }

  const statusCode = err.statusCode || (res.statusCode >= 400 ? res.statusCode : 500);

  // Security: Never leak full error stack or internal paths in production
  const responsePayload = {
    success: false,
    message: err.message || 'An internal server error occurred. Please try again later.'
  };

  if (err.errors && Array.isArray(err.errors)) {
    responsePayload.errors = err.errors;
  }

  if (!config.isProd && err.stack) {
    responsePayload.stack = err.stack;
  }

  console.error(`[Error ${statusCode}] ${req.method} ${req.originalUrl}:`, err.message);

  res.status(statusCode).json(responsePayload);
}
