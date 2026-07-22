import jwt from 'jsonwebtoken';
import { envConfig } from '../config/env.config.js';

/**
 * Generates a signed JWT token for a given user payload
 * @param {object} payload - e.g. { id: user._id, role: user.role }
 * @returns {string} Signed JWT token
 */
export const generateToken = (payload) => {
  return jwt.sign(payload, envConfig.jwtSecret, {
    expiresIn: envConfig.jwtExpiresIn,
  });
};

/**
 * Verifies a JWT token signature and expiration
 * @param {string} token 
 * @returns {object} Decoded payload
 */
export const verifyToken = (token) => {
  return jwt.verify(token, envConfig.jwtSecret);
};
