import { RoiCronService } from '../services/roiCron.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiResponse } from '../utils/apiResponse.js';
import { HTTP_STATUS } from '../constants/http.constants.js';

export class AdminController {
  /**
   * POST /api/v1/admin/trigger-roi-cron
   * Manually trigger Daily ROI batch process (Admin endpoint)
   */
  static triggerRoiCron = asyncHandler(async (req, res) => {
    const summary = await RoiCronService.processDailyRoi();
    return res
      .status(HTTP_STATUS.OK)
      .json(new ApiResponse(HTTP_STATUS.OK, summary, 'Daily ROI Cron triggered successfully'));
  });
}
