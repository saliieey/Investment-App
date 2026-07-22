import { ROIHistory } from '../models/roiHistory.model.js';

export class ROIHistoryRepository {
  /**
   * Create a new ROI history entry
   */
  static async createRoiHistory(data, session = null) {
    const options = session ? { session } : {};
    const roiHistory = new ROIHistory(data);
    await roiHistory.save(options);
    return roiHistory.toObject({ virtuals: true });
  }

  /**
   * Find ROI history for a user with pagination
   */
  static async findUserRoiHistory(userId, { page = 1, limit = 10 } = {}) {
    const query = { userId };
    const skip = (page - 1) * limit;

    const [roiHistory, total] = await Promise.all([
      ROIHistory.find(query)
        .populate('investmentId', 'amount dailyRoiPercentage')
        .sort({ payoutDate: -1 })
        .skip(skip)
        .limit(limit)
        .lean({ virtuals: true }),
      ROIHistory.countDocuments(query),
    ]);

    const totalPages = Math.ceil(total / limit) || 1;
    return {
      roiHistory,
      pagination: {
        total,
        page,
        limit,
        totalPages,
        hasNext: page < totalPages,
        hasPrevious: page > 1,
      },
    };
  }
}
