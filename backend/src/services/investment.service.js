import mongoose from 'mongoose';
import { InvestmentRepository } from '../repositories/investment.repository.js';
import { UserRepository } from '../repositories/user.repository.js';
import { WalletTransactionRepository } from '../repositories/walletTransaction.repository.js';
import { ReferralService } from './referral.service.js';
import { roundCurrency } from '../helpers/financial.helper.js';
import { DEFAULT_INVESTMENT_RULES, TRANSACTION_TYPES } from '../constants/app.constants.js';
import { ApiError } from '../utils/apiError.js';
import { HTTP_STATUS } from '../constants/http.constants.js';

export class InvestmentService {
  /**
   * Create a new investment and trigger referral distribution inside an ACID transaction session
   */
  static async createInvestment(userId, amount) {
    const user = await UserRepository.findById(userId);
    if (!user) {
      throw new ApiError(HTTP_STATUS.NOT_FOUND, 'User profile not found');
    }

    if (user.status === 'SUSPENDED') {
      throw new ApiError(HTTP_STATUS.FORBIDDEN, 'Account is suspended. Investments not allowed.');
    }

    const dailyRoiPercentage = DEFAULT_INVESTMENT_RULES.DEFAULT_DAILY_ROI_PERCENTAGE;
    const dailyRoiAmount = roundCurrency((amount * dailyRoiPercentage) / 100);
    const durationDays = DEFAULT_INVESTMENT_RULES.DEFAULT_DURATION_DAYS;

    // Next payout date set to next day midnight (24 hours from start)
    const nextPayoutDate = new Date();
    nextPayoutDate.setDate(nextPayoutDate.getDate() + 1);
    nextPayoutDate.setHours(0, 0, 0, 0);

    const session = await mongoose.startSession();
    session.startTransaction();

    try {
      // 1. Create investment record
      const investment = await InvestmentRepository.createInvestment(
        {
          userId,
          amount,
          dailyRoiPercentage,
          dailyRoiAmount,
          durationDays,
          nextPayoutDate,
        },
        session
      );

      // 2. Update user's totalInvested counter
      const updatedUser = await UserRepository.updateFinancials(
        userId,
        {
          $inc: { totalInvested: amount },
        },
        session
      );

      // 3. Record WalletTransaction for investment
      await WalletTransactionRepository.createTransaction(
        {
          userId,
          type: TRANSACTION_TYPES.INVESTMENT,
          amount,
          balanceBefore: updatedUser.walletBalance,
          balanceAfter: updatedUser.walletBalance,
          description: `Investment package purchased of $${amount}`,
          referenceId: investment._id,
        },
        session
      );

      // 4. Distribute multi-level referral commissions (Level 1-5)
      await ReferralService.distributeReferralCommissions(user, investment, session);

      await session.commitTransaction();
      session.endSession();

      return investment;
    } catch (error) {
      await session.abortTransaction();
      session.endSession();
      throw error;
    }
  }

  /**
   * Get user investments with pagination
   */
  static async getUserInvestments(userId, { page, limit, status }) {
    return InvestmentRepository.findUserInvestments(userId, { page, limit, status });
  }

  /**
   * Get investment summary metrics for dashboard
   */
  static async getSummary(userId) {
    return InvestmentRepository.getSummaryStats(userId);
  }
}
