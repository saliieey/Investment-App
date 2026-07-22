import { REFERRAL_COMMISSIONS, TRANSACTION_TYPES } from '../constants/app.constants.js';
import { roundCurrency } from '../helpers/financial.helper.js';
import { UserRepository } from '../repositories/user.repository.js';
import { ReferralIncomeRepository } from '../repositories/referralIncome.repository.js';
import { WalletTransactionRepository } from '../repositories/walletTransaction.repository.js';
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

    const buildTree = async (parentUser) => {
      const directChildren = await UserRepository.findDirectReferrals(parentUser._id);
      
      const childrenWithTrees = await Promise.all(
        directChildren.map(async (child) => await buildTree(child))
      );

      return {
        id: parentUser._id,
        name: parentUser.name,
        email: parentUser.email,
        referralCode: parentUser.referralCode,
        walletBalance: parentUser.walletBalance,
        totalInvested: parentUser.totalInvested,
        childrenCount: directChildren.length,
        children: childrenWithTrees,
      };
    };

    return buildTree(rootUser);
  }
}
