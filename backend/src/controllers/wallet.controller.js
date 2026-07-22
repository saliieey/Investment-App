import { WalletService } from '../services/wallet.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiResponse } from '../utils/apiResponse.js';
import { HTTP_STATUS } from '../constants/http.constants.js';

export class WalletController {
  /**
   * GET /api/v1/wallet/transactions
   */
  static getTransactions = asyncHandler(async (req, res) => {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const type = req.query.type || null;

    const result = await WalletService.getTransactions(req.user._id, { page, limit, type });
    return res
      .status(HTTP_STATUS.OK)
      .json(
        new ApiResponse(
          HTTP_STATUS.OK,
          result.transactions,
          'Wallet transactions fetched successfully',
          result.pagination
        )
      );
  });

  /**
   * GET /api/v1/wallet/roi-history
   */
  static getRoiHistory = asyncHandler(async (req, res) => {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;

    const result = await WalletService.getRoiHistory(req.user._id, { page, limit });
    return res
      .status(HTTP_STATUS.OK)
      .json(
        new ApiResponse(
          HTTP_STATUS.OK,
          result.roiHistory,
          'ROI history fetched successfully',
          result.pagination
        )
      );
  });

  /**
   * GET /api/v1/wallet/referral-history
   */
  static getReferralHistory = asyncHandler(async (req, res) => {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;

    const result = await WalletService.getReferralHistory(req.user._id, { page, limit });
    return res
      .status(HTTP_STATUS.OK)
      .json(
        new ApiResponse(
          HTTP_STATUS.OK,
          result.referralHistory,
          'Referral income history fetched successfully',
          result.pagination
        )
      );
  });

  /**
   * GET /api/v1/wallet/overview
   */
  static getWalletOverview = asyncHandler(async (req, res) => {
    const overview = await WalletService.getWalletOverview(req.user._id);
    return res
      .status(HTTP_STATUS.OK)
      .json(new ApiResponse(HTTP_STATUS.OK, overview, 'Wallet overview fetched successfully'));
  });
}
