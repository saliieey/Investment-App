import { ApiError } from '../utils/apiError.js';
import { HTTP_STATUS } from '../constants/http.constants.js';
import { logger } from '../utils/logger.js';
import { envConfig } from '../config/env.config.js';

export const errorHandler = (err, req, res, next) => {
  let error = err;

  // Handle Mongoose CastError (invalid ObjectId)
  if (err.name === 'CastError') {
    const message = `Resource not found with id of ${err.value}`;
    error = new ApiError(HTTP_STATUS.NOT_FOUND, message);
  }

  // Handle Mongoose duplicate key error (code 11000)
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] || 'field';
    const message = `Duplicate value entered for ${field}. Please use another value.`;
    error = new ApiError(HTTP_STATUS.CONFLICT, message);
  }

  // Handle Mongoose ValidationError
  if (err.name === 'ValidationError') {
    const errors = Object.values(err.errors).map((val) => val.message);
    const message = 'Invalid input parameters';
    error = new ApiError(HTTP_STATUS.BAD_REQUEST, message, errors);
  }

  // Handle JWT error
  if (err.name === 'JsonWebTokenError') {
    error = new ApiError(HTTP_STATUS.UNAUTHORIZED, 'Invalid authentication token');
  }

  // Handle JWT expired error
  if (err.name === 'TokenExpiredError') {
    error = new ApiError(HTTP_STATUS.UNAUTHORIZED, 'Authentication token expired');
  }

  const statusCode = error.statusCode || HTTP_STATUS.INTERNAL_SERVER_ERROR;
  const message = error.message || 'Internal Server Error';

  logger.error(`[${req.method}] ${req.originalUrl} - ${message}`, {
    statusCode,
    errors: error.errors,
    stack: envConfig.isProduction ? undefined : err.stack,
  });

  return res.status(statusCode).json({
    success: false,
    message,
    errors: error.errors && error.errors.length > 0 ? error.errors : undefined,
  });
};
