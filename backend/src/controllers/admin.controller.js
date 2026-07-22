import { RoiCronService } from '../services/roiCron.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiResponse } from '../utils/apiResponse.js';
import { HTTP_STATUS } from '../constants/http.constants.js';

export class AdminController {
  /**
   * POST /api/v1/admin/trigger-roi-cron
   * Manually trigger Daily ROI batch process (Admin endpoint)
   * Supports ?force=true or ?date=YYYY-MM-DD for testing newly created packages
   */
  static triggerRoiCron = asyncHandler(async (req, res) => {
    let targetDate = new Date();

    if (req.query.date || req.body.date) {
      targetDate = new Date(req.query.date || req.body.date);
    } else if (req.query.force === 'true' || req.body.force === true) {
      // Advance evaluation date to tomorrow so newly created packages (whose nextPayoutDate is tomorrow 00:00) become immediately eligible
      targetDate.setDate(targetDate.getDate() + 1);
      targetDate.setHours(12, 0, 0, 0);
    }

    const summary = await RoiCronService.processDailyRoi(targetDate);
    return res
      .status(HTTP_STATUS.OK)
      .json(new ApiResponse(HTTP_STATUS.OK, summary, 'Daily ROI Cron triggered successfully'));
  });
}
