import { ApiError } from '../utils/apiError.js';
import { HTTP_STATUS } from '../constants/http.constants.js';

/**
 * Middleware factory for validating request bodies against Zod schemas
 * @param {import('zod').ZodSchema} schema 
 */
export const validate = (schema) => (req, res, next) => {
  try {
    const parsed = schema.parse(req.body);
    req.body = parsed; // Use sanitized body
    next();
  } catch (error) {
    if (error.errors) {
      const errorMessages = error.errors.map((issue) => issue.message);
      return next(new ApiError(HTTP_STATUS.BAD_REQUEST, 'Validation Error', errorMessages));
    }
    return next(error);
  }
};
