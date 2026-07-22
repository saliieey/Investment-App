import { ReferralIncome } from '../models/referralIncome.model.js';

export class ReferralIncomeRepository {
  /**
   * Create referral income log entry
   */
  static async createReferralIncome(data, session = null) {
    const options = session ? { session } : {};
    const referralIncome = new ReferralIncome(data);
    await referralIncome.save(options);
    return referralIncome.toObject({ virtuals: true });
  }

  /**
   * Find referral income history for a beneficiary user with pagination
   */
  static async findUserReferralHistory(beneficiaryId, { page = 1, limit = 10 } = {}) {
    const query = { beneficiaryId };
    const skip = (page - 1) * limit;

    const [referralHistory, total] = await Promise.all([
      ReferralIncome.find(query)
        .populate('sourceUserId', 'name email referralCode')
        .populate('investmentId', 'amount')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean({ virtuals: true }),
      ReferralIncome.countDocuments(query),
    ]);

    const totalPages = Math.ceil(total / limit) || 1;
    return {
      referralHistory,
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
