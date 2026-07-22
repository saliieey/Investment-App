import mongoose from 'mongoose';
import { INVESTMENT_STATUS, DEFAULT_INVESTMENT_RULES } from '../constants/app.constants.js';

const investmentSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User ID is required'],
      index: true,
    },
    amount: {
      type: Number,
      required: [true, 'Investment amount is required'],
      min: [DEFAULT_INVESTMENT_RULES.MIN_INVESTMENT_AMOUNT, `Minimum investment is ${DEFAULT_INVESTMENT_RULES.MIN_INVESTMENT_AMOUNT}`],
    },
    dailyRoiPercentage: {
      type: Number,
      required: true,
      default: DEFAULT_INVESTMENT_RULES.DEFAULT_DAILY_ROI_PERCENTAGE,
    },
    dailyRoiAmount: {
      type: Number,
      required: true,
    },
    durationDays: {
      type: Number,
      required: true,
      default: DEFAULT_INVESTMENT_RULES.DEFAULT_DURATION_DAYS,
    },
    totalRoiPaid: {
      type: Number,
      default: 0,
      min: 0,
    },
    daysPaid: {
      type: Number,
      default: 0,
      min: 0,
    },
    status: {
      type: String,
      enum: Object.values(INVESTMENT_STATUS),
      default: INVESTMENT_STATUS.ACTIVE,
      index: true,
    },
    startDate: {
      type: Date,
      default: Date.now,
    },
    lastPayoutDate: {
      type: Date,
      default: null,
    },
    nextPayoutDate: {
      type: Date,
      required: true,
      index: true,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Compound indexes for optimized cron and user lookups
investmentSchema.index({ status: 1, nextPayoutDate: 1 });
investmentSchema.index({ userId: 1, status: 1 });

/**
 * Virtual: Total expected payout over full duration
 */
investmentSchema.virtual('totalExpectedRoi').get(function () {
  return this.dailyRoiAmount * this.durationDays;
});

/**
 * Virtual: Remaining unpaid ROI
 */
investmentSchema.virtual('remainingRoi').get(function () {
  return Math.max(0, this.totalExpectedRoi - this.totalRoiPaid);
});

export const Investment = mongoose.model('Investment', investmentSchema);
