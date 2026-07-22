import { REFERRAL_COMMISSIONS, TRANSACTION_TYPES } from '../constants/app.constants.js';
import { roundCurrency } from '../helpers/financial.helper.js';
import { UserRepository } from '../repositories/user.repository.js';
import { ReferralIncomeRepository } from '../repositories/referralIncome.repository.js';
import { WalletTransactionRepository } from '../repositories/walletTransaction.repository.js';
import { ReferralIncome } from '../models/referralIncome.model.js';
import { User } from '../models/user.model.js';
import { logger } from '../utils/logger.js';

export class ReferralService {
  /**
   * Distributes multi-level referral commissions to ancestor sponsors up to 5 levels deep
   * @param {Object} investorUser - User making the investment
   * @param {Object} investment - Created investment document
   * @param {Object} session - MongoDB ACID transaction session
   */
  static async distributeReferralCommissions(investorUser, investment, session) {
    if (!investorUser.sponsorsPath || investorUser.sponsorsPath.length === 0) {
      return; // No sponsors in tree
    }

    const sponsorsPath = investorUser.sponsorsPath;
    const pathLength = sponsorsPath.length;

    // Traverse up to 5 levels starting from closest sponsor
    for (let levelIndex = 0; levelIndex < REFERRAL_COMMISSIONS.length; levelIndex++) {
      const levelConfig = REFERRAL_COMMISSIONS[levelIndex]; // Level 1..5
      const sponsorIndex = pathLength - 1 - levelIndex;

      if (sponsorIndex < 0) break; // Exceeded available ancestor depth

      const sponsorId = sponsorsPath[sponsorIndex];
      const sponsor = await UserRepository.findById(sponsorId);

      if (!sponsor || sponsor.status === 'SUSPENDED') {
        continue; // Skip suspended or missing sponsors
      }

      const commissionPercentage = levelConfig.percentage;
      const commissionAmount = roundCurrency((investment.amount * commissionPercentage) / 100);

      if (commissionAmount <= 0) continue;

      // 1. Update sponsor wallet balance & referral income totals
      const updatedSponsor = await UserRepository.updateFinancials(
        sponsorId,
        {
          $inc: {
            walletBalance: commissionAmount,
            totalReferralIncome: commissionAmount,
          },
        },
        session
      );

      // 2. Create ReferralIncome log
      const referralLog = await ReferralIncomeRepository.createReferralIncome(
        {
          beneficiaryId: sponsorId,
          sourceUserId: investorUser._id,
          investmentId: investment._id,
          level: levelConfig.level,
          commissionPercentage,
          amount: commissionAmount,
        },
        session
      );

      // 3. Create WalletTransaction log for sponsor
      await WalletTransactionRepository.createTransaction(
        {
          userId: sponsorId,
          type: TRANSACTION_TYPES.REFERRAL_BONUS,
          amount: commissionAmount,
          balanceBefore: roundCurrency(updatedSponsor.walletBalance - commissionAmount),
          balanceAfter: updatedSponsor.walletBalance,
          description: `Level ${levelConfig.level} referral bonus from ${investorUser.name}`,
          referenceId: referralLog._id,
        },
        session
      );

      logger.info(
        `Distributed Level ${levelConfig.level} bonus of $${commissionAmount} to Sponsor ${sponsorId} for investment ${investment._id}`
      );
    }
  }

  /**
   * Get recursive referral tree for a specific user up to unlimited depth
   */
  static async getReferralTree(userId) {
    const rootUser = await UserRepository.findById(userId);
    if (!rootUser) return null;

    const buildTree = async (parentUser, currentDepth = 1) => {
      const directChildren = await UserRepository.findDirectReferrals(parentUser._id);

      const childrenWithTrees = await Promise.all(
        directChildren.map(async (child) => await buildTree(child, currentDepth + 1))
      );

      return {
        id: parentUser._id,
        name: parentUser.name,
        email: parentUser.email,
        referralCode: parentUser.referralCode,
        walletBalance: parentUser.walletBalance,
        totalInvested: parentUser.totalInvested,
        level: currentDepth,
        childrenCount: directChildren.length,
        children: childrenWithTrees,
      };
    };

    return buildTree(rootUser, 1);
  }

  /**
   * Get direct level-1 referrals for a user
   */
  static async getDirectReferrals(userId) {
    return UserRepository.findDirectReferrals(userId);
  }

  /**
   * Get referral earnings & team volume breakdown summary by levels 1 to 5
   */
  static async getReferralSummary(userId) {
    // Aggregation pipeline to group income by level (Level 1..5)
    const levelEarnings = await ReferralIncome.aggregate([
      { $match: { beneficiaryId: userId } },
      {
        $group: {
          _id: '$level',
          totalAmount: { $sum: '$amount' },
          count: { $sum: 1 },
        },
      },
    ]);

    // Calculate total team size via sponsorsPath array match
    const totalTeamSize = await User.countDocuments({ sponsorsPath: userId });
    const directReferralsCount = await User.countDocuments({ referredBy: userId });

    const breakdown = REFERRAL_COMMISSIONS.map((config) => {
      const match = levelEarnings.find((item) => item._id === config.level);
      return {
        level: config.level,
        commissionPercentage: config.percentage,
        totalEarned: match ? roundCurrency(match.totalAmount) : 0,
        transactionsCount: match ? match.count : 0,
      };
    });

    const user = await UserRepository.findById(userId);

    return {
      totalReferralIncome: user ? user.totalReferralIncome : 0,
      directReferralsCount,
      totalTeamSize,
      levelBreakdown: breakdown,
    };
  }
}
