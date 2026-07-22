import { Investment } from '../models/investment.model.js';

export class InvestmentRepository {
  /**
   * Create a new investment document
   */
  static async createInvestment(data, session = null) {
    const options = session ? { session } : {};
    const investment = new Investment(data);
    await investment.save(options);
    return investment.toObject({ virtuals: true });
  }

  /**
   * Find investment by ID
   */
  static async findById(id) {
    return Investment.findById(id).lean({ virtuals: true });
  }

  /**
   * Find investments for a specific user with pagination & optional status filter
   */
  static async findUserInvestments(userId, { page = 1, limit = 10, status = null } = {}) {
    const query = { userId };
    if (status) {
      query.status = status;
    }

    const skip = (page - 1) * limit;

    const [investments, total] = await Promise.all([
      Investment.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean({ virtuals: true }),
      Investment.countDocuments(query),
    ]);

    const totalPages = Math.ceil(total / limit) || 1;
    return {
      investments,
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

  /**
   * Aggregate investment summary statistics for a user
   */
  static async getSummaryStats(userId) {
    const stats = await Investment.aggregate([
      { $match: { userId } },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
          totalAmount: { $sum: '$amount' },
          totalRoiPaid: { $sum: '$totalRoiPaid' },
        },
      },
    ]);

    const result = {
      totalInvested: 0,
      activeInvestmentsCount: 0,
      completedInvestmentsCount: 0,
      totalRoiEarned: 0,
    };

    stats.forEach((item) => {
      if (item._id === 'ACTIVE') {
        result.activeInvestmentsCount = item.count;
      } else if (item._id === 'COMPLETED') {
        result.completedInvestmentsCount = item.count;
      }
      result.totalInvested += item.totalAmount;
      result.totalRoiEarned += item.totalRoiPaid;
    });

    return result;
  }
}
