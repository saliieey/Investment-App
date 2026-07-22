import { verifyToken } from '../utils/jwt.util.js';
import { ApiError } from '../utils/apiError.js';
import { HTTP_STATUS } from '../constants/http.constants.js';
import { UserRepository } from '../repositories/user.repository.js';
import { asyncHandler } from '../utils/asyncHandler.js';

/**
 * Protect routes by verifying JWT Bearer token
 */
export const authenticate = asyncHandler(async (req, res, next) => {
  let token = null;
  const authHeader = req.headers.authorization;

  if (authHeader && authHeader.startsWith('Bearer ')) {
    token = authHeader.split(' ')[1];
  }

  if (!token) {
    throw new ApiError(HTTP_STATUS.UNAUTHORIZED, 'Authentication token required');
  }

  try {
    const decoded = verifyToken(token);
    const user = await UserRepository.findById(decoded.id);

    if (!user) {
      throw new ApiError(HTTP_STATUS.UNAUTHORIZED, 'User no longer exists');
    }

    if (user.status === 'SUSPENDED') {
      throw new ApiError(HTTP_STATUS.FORBIDDEN, 'Account has been suspended');
    }

    req.user = user;
    next();
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError(HTTP_STATUS.UNAUTHORIZED, 'Invalid or expired authentication token');
  }
});

/**
 * Authorize route by user role(s)
 * @param  {...string} allowedRoles 
 */
export const authorizeRoles = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      throw new ApiError(
        HTTP_STATUS.FORBIDDEN,
        `Access denied. Required role: ${allowedRoles.join(' or ')}`
      );
    }
    next();
  };
};
