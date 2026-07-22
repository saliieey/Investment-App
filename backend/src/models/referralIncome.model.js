import mongoose from 'mongoose';

const referralIncomeSchema = new mongoose.Schema(
  {
    beneficiaryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Beneficiary User ID is required'],
      index: true,
    },
    sourceUserId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Source User ID is required'],
      index: true,
    },
    investmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Investment',
      required: [true, 'Investment ID is required'],
      index: true,
    },
    level: {
      type: Number,
      required: [true, 'Referral level is required'],
      min: 1,
      max: 5,
      index: true,
    },
    commissionPercentage: {
      type: Number,
      required: true,
      min: 0,
    },
    amount: {
      type: Number,
      required: [true, 'Referral income amount is required'],
      min: 0,
    },
  },
  {
    timestamps: true,
  }
);

referralIncomeSchema.index({ beneficiaryId: 1, createdAt: -1 });

export const ReferralIncome = mongoose.model('ReferralIncome', referralIncomeSchema);
