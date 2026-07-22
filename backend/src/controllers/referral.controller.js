import { ReferralService } from '../services/referral.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiResponse } from '../utils/apiResponse.js';
import { HTTP_STATUS } from '../constants/http.constants.js';

export class ReferralController {
  /**
   * GET /api/v1/referrals/tree
   */
  static getReferralTree = asyncHandler(async (req, res) => {
    const tree = await ReferralService.getReferralTree(req.user._id);
    return res
      .status(HTTP_STATUS.OK)
      .json(new ApiResponse(HTTP_STATUS.OK, tree, 'Referral tree fetched successfully'));
  });

  /**
   * GET /api/v1/referrals/direct
   */
  static getDirectReferrals = asyncHandler(async (req, res) => {
    const referrals = await ReferralService.getDirectReferrals(req.user._id);
    return res
      .status(HTTP_STATUS.OK)
      .json(new ApiResponse(HTTP_STATUS.OK, referrals, 'Direct referrals fetched successfully'));
  });

  /**
   * GET /api/v1/referrals/summary
   */
  static getReferralSummary = asyncHandler(async (req, res) => {
    const summary = await ReferralService.getReferralSummary(req.user._id);
    return res
      .status(HTTP_STATUS.OK)
      .json(new ApiResponse(HTTP_STATUS.OK, summary, 'Referral summary fetched successfully'));
  });
}
