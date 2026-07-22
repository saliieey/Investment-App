import mongoose from 'mongoose';
import { Investment } from '../models/investment.model.js';
import { ROIHistory } from '../models/roiHistory.model.js';
import { UserRepository } from '../repositories/user.repository.js';
import { WalletTransactionRepository } from '../repositories/walletTransaction.repository.js';
import { roundCurrency } from '../helpers/financial.helper.js';
import { TRANSACTION_TYPES, INVESTMENT_STATUS } from '../constants/app.constants.js';
import { logger } from '../utils/logger.js';

let isCronRunning = false;

export class RoiCronService {
  /**
   * Main idempotent Daily ROI payout processor
   * @param {Date} [executionDate=new Date()] - Target processing date
   * @returns {Promise<Object>} Batch summary report
   */
  static async processDailyRoi(executionDate = new Date()) {
    if (isCronRunning) {
      logger.warn('[CRON] Daily ROI process is already running. Skipping concurrent execution.');
      return { status: 'LOCKED', message: 'Cron execution in progress' };
    }

    isCronRunning = true;
    const startTime = Date.now();

    // Standardize processing date string (YYYY-MM-DD)
    const dateStr = executionDate.toISOString().split('T')[0];

    logger.info(`[CRON] Starting Daily ROI Payout Batch processing for Date: ${dateStr}`);

    const batchSummary = {
      executionDate: dateStr,
      totalActiveEligible: 0,
      processed: 0,
      payoutsSuccess: 0,
      investmentsCompleted: 0,
      skippedDuplicates: 0,
      failed: 0,
      durationMs: 0,
    };

    try {
      // 1. Fetch active investments due for ROI payout
      const dueInvestments = await Investment.find({
        status: INVESTMENT_STATUS.ACTIVE,
        nextPayoutDate: { $lte: executionDate },
      }).lean();

      batchSummary.totalActiveEligible = dueInvestments.length;

      logger.info(`[CRON] Found ${dueInvestments.length} active investments eligible for ROI payout.`);

      for (const investment of dueInvestments) {
        batchSummary.processed++;
        const payoutBatchId = `${investment._id}_${dateStr}`;

        // 2. Pre-check idempotency (avoid entering transaction if already processed)
        const existingRecord = await ROIHistory.findOne({ payoutBatchId }).lean();
        if (existingRecord) {
          logger.warn(`[CRON] Payout batch ${payoutBatchId} already exists. Skipping.`);
          batchSummary.skippedDuplicates++;
          continue;
        }

        // 3. Process payout inside isolated ACID transaction session
        const session = await mongoose.startSession();
        session.startTransaction();

        try {
          const payoutAmount = roundCurrency(investment.dailyRoiAmount);
          const newDaysPaid = investment.daysPaid + 1;
          const newTotalRoiPaid = roundCurrency(investment.totalRoiPaid + payoutAmount);
          const isCompleted = newDaysPaid >= investment.durationDays;

          // Next payout scheduled for tomorrow midnight
          const nextPayout = new Date(investment.nextPayoutDate || executionDate);
          nextPayout.setDate(nextPayout.getDate() + 1);
          nextPayout.setHours(0, 0, 0, 0);

          // A. Create ROIHistory record (guaranteed unique by payoutBatchId index)
          const roiRecord = new ROIHistory({
            userId: investment.userId,
            investmentId: investment._id,
            amount: payoutAmount,
            payoutDate: executionDate,
            payoutBatchId,
            status: 'SUCCESS',
          });
          await roiRecord.save({ session });

          // B. Update Investment state
          await Investment.findByIdAndUpdate(
            investment._id,
            {
              $inc: { daysPaid: 1, totalRoiPaid: payoutAmount },
              $set: {
                lastPayoutDate: executionDate,
                nextPayoutDate: nextPayout,
                status: isCompleted ? INVESTMENT_STATUS.COMPLETED : INVESTMENT_STATUS.ACTIVE,
              },
            },
            { session }
          );

          // C. Credit user wallet balance & totalRoiEarned counter
          const updatedUser = await UserRepository.updateFinancials(
            investment.userId,
            {
              $inc: {
                walletBalance: payoutAmount,
                totalRoiEarned: payoutAmount,
              },
            },
            session
          );

          // D. Create WalletTransaction ledger log
          await WalletTransactionRepository.createTransaction(
            {
              userId: investment.userId,
              type: TRANSACTION_TYPES.ROI_PAYOUT,
              amount: payoutAmount,
              balanceBefore: roundCurrency(updatedUser.walletBalance - payoutAmount),
              balanceAfter: updatedUser.walletBalance,
              description: `Daily ROI payout (Day ${newDaysPaid}/${investment.durationDays}) for Investment $${investment.amount}`,
              referenceId: roiRecord._id,
            },
            session
          );

          await session.commitTransaction();
          session.endSession();

          batchSummary.payoutsSuccess++;
          if (isCompleted) batchSummary.investmentsCompleted++;

          logger.info(
            `[CRON] Successfully processed $${payoutAmount} ROI payout for User ${investment.userId} (Investment: ${investment._id})`
          );
        } catch (itemError) {
          await session.abortTransaction();
          session.endSession();

          if (itemError.code === 11000) {
            logger.warn(`[CRON] Duplicate key error caught for batch ${payoutBatchId}. Skipped.`);
            batchSummary.skippedDuplicates++;
          } else {
            logger.error(`[CRON] Error processing payout for investment ${investment._id}: ${itemError.message}`);
            batchSummary.failed++;
          }
        }
      }

      batchSummary.durationMs = Date.now() - startTime;
      logger.info(`[CRON] Daily ROI Batch completed in ${batchSummary.durationMs}ms`, batchSummary);
      return batchSummary;
    } catch (error) {
      logger.error(`[CRON FATAL] Daily ROI batch process error: ${error.message}`);
      throw error;
    } finally {
      isCronRunning = false;
    }
  }
}
