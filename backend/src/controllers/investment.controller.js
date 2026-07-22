import { InvestmentService } from '../services/investment.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiResponse } from '../utils/apiResponse.js';
import { HTTP_STATUS } from '../constants/http.constants.js';

export class InvestmentController {
  /**
   * POST /api/v1/investments
   */
  static createInvestment = asyncHandler(async (req, res) => {
    const { amount } = req.body;
    const investment = await InvestmentService.createInvestment(req.user._id, amount);
    return res
      .status(HTTP_STATUS.CREATED)
      .json(new ApiResponse(HTTP_STATUS.CREATED, investment, 'Investment created successfully'));
  });

  /**
   * GET /api/v1/investments
   */
  static getUserInvestments = asyncHandler(async (req, res) => {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const status = req.query.status || null;

    const result = await InvestmentService.getUserInvestments(req.user._id, { page, limit, status });
    return res
      .status(HTTP_STATUS.OK)
      .json(
        new ApiResponse(
          HTTP_STATUS.OK,
          result.investments,
          'User investments fetched successfully',
          result.pagination
        )
      );
  });

  /**
   * GET /api/v1/investments/summary
   */
  static getSummary = asyncHandler(async (req, res) => {
    const summary = await InvestmentService.getSummary(req.user._id);
    return res
      .status(HTTP_STATUS.OK)
      .json(new ApiResponse(HTTP_STATUS.OK, summary, 'Investment summary fetched successfully'));
  });
}
