import { WalletTransactionRepository } from '../repositories/walletTransaction.repository.js';
import { ROIHistoryRepository } from '../repositories/roiHistory.repository.js';
import { ReferralIncomeRepository } from '../repositories/referralIncome.repository.js';
import { UserRepository } from '../repositories/user.repository.js';
import { ApiError } from '../utils/apiError.js';
import { HTTP_STATUS } from '../constants/http.constants.js';

export class WalletService {
  /**
   * Get user wallet transactions with pagination & optional type filter
   */
  static async getTransactions(userId, { page, limit, type }) {
    return WalletTransactionRepository.findUserTransactions(userId, { page, limit, type });
  }

  /**
   * Get user ROI payout history with pagination
   */
  static async getRoiHistory(userId, { page, limit }) {
    return ROIHistoryRepository.findUserRoiHistory(userId, { page, limit });
  }

  /**
   * Get user referral income history with pagination
   */
  static async getReferralHistory(userId, { page, limit }) {
    return ReferralIncomeRepository.findUserReferralHistory(userId, { page, limit });
  }

  /**
   * Get complete wallet overview metrics
   */
  static async getWalletOverview(userId) {
    const user = await UserRepository.findById(userId);
    if (!user) {
      throw new ApiError(HTTP_STATUS.NOT_FOUND, 'User profile not found');
    }

    return {
      walletBalance: user.walletBalance,
      totalInvested: user.totalInvested,
      totalRoiEarned: user.totalRoiEarned,
      totalReferralIncome: user.totalReferralIncome,
    };
  }
}
