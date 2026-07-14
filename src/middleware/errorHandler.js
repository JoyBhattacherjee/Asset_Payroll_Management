const { StatusCodes } = require('http-status-codes');
const ApiError = require('../utils/ApiError');
const logger = require('../utils/logger');
const config = require('../config');

/** Catch-all 404 for unmatched routes. */
function notFound(req, _res, next) {
  next(ApiError.notFound(`Route not found: ${req.method} ${req.originalUrl}`));
}

/**
 * Central error handler. Normalises Mongoose, JWT and Zod errors into the
 * ApiError shape and emits a consistent JSON error envelope.
 */
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  let error = err;

  // Mongoose bad ObjectId
  if (err.name === 'CastError') {
    error = ApiError.badRequest(`Invalid ${err.path}: ${err.value}`);
  }
  // Mongoose duplicate key
  else if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] || 'field';
    error = ApiError.conflict(`Duplicate value for ${field}`);
  }
  // Mongoose validation
  else if (err.name === 'ValidationError') {
    const details = Object.values(err.errors).map((e) => ({
      field: e.path,
      message: e.message,
    }));
    error = ApiError.unprocessable('Validation failed', details);
  }
  // Anything not already an ApiError → 500
  else if (!(error instanceof ApiError)) {
    error = ApiError.internal(err.message || 'Something went wrong');
    error.isOperational = false;
  }

  const statusCode = error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR;

  if (statusCode >= 500) {
    logger.error(`${req.method} ${req.originalUrl} → ${err.stack || err.message}`);
  }

  res.status(statusCode).json({
    success: false,
    message: error.message,
    ...(error.details && { errors: error.details }),
    ...(!config.isProd && { stack: err.stack }),
  });
}

module.exports = { notFound, errorHandler };
