import { AuthService } from '../services/auth.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiResponse } from '../utils/apiResponse.js';
import { HTTP_STATUS } from '../constants/http.constants.js';

export class AuthController {
  /**
   * POST /api/v1/auth/register
   */
  static register = asyncHandler(async (req, res) => {
    const result = await AuthService.register(req.body);
    return res
      .status(HTTP_STATUS.CREATED)
      .json(new ApiResponse(HTTP_STATUS.CREATED, result, 'User registered successfully'));
  });

  /**
   * POST /api/v1/auth/login
   */
  static login = asyncHandler(async (req, res) => {
    const result = await AuthService.login(req.body);
    return res
      .status(HTTP_STATUS.OK)
      .json(new ApiResponse(HTTP_STATUS.OK, result, 'Login successful'));
  });

  /**
   * GET /api/v1/auth/me
   */
  static getMe = asyncHandler(async (req, res) => {
    const profile = await AuthService.getProfile(req.user._id);
    return res
      .status(HTTP_STATUS.OK)
      .json(new ApiResponse(HTTP_STATUS.OK, profile, 'User profile fetched successfully'));
  });
}
