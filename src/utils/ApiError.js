const { StatusCodes } = require('http-status-codes');

/**
 * Operational error carrying an HTTP status code. Thrown anywhere in the
 * request lifecycle and translated to a JSON response by the error handler.
 */
class ApiError extends Error {
  constructor(statusCode, message, details = undefined) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;
    this.details = details;
    Error.captureStackTrace(this, this.constructor);
  }

  static badRequest(msg = 'Bad request', details) {
    return new ApiError(StatusCodes.BAD_REQUEST, msg, details);
  }
  static unauthorized(msg = 'Unauthorized') {
    return new ApiError(StatusCodes.UNAUTHORIZED, msg);
  }
  static forbidden(msg = 'Forbidden') {
    return new ApiError(StatusCodes.FORBIDDEN, msg);
  }
  static notFound(msg = 'Resource not found') {
    return new ApiError(StatusCodes.NOT_FOUND, msg);
  }
  static conflict(msg = 'Conflict') {
    return new ApiError(StatusCodes.CONFLICT, msg);
  }
  static unprocessable(msg = 'Unprocessable entity', details) {
    return new ApiError(StatusCodes.UNPROCESSABLE_ENTITY, msg, details);
  }
  static internal(msg = 'Internal server error') {
    return new ApiError(StatusCodes.INTERNAL_SERVER_ERROR, msg);
  }
}

module.exports = ApiError;
