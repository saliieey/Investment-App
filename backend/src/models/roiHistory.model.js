import mongoose from 'mongoose';

const roiHistorySchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User ID is required'],
      index: true,
    },
    investmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Investment',
      required: [true, 'Investment ID is required'],
      index: true,
    },
    amount: {
      type: Number,
      required: [true, 'ROI payout amount is required'],
      min: [0, 'ROI amount cannot be negative'],
    },
    payoutDate: {
      type: Date,
      required: true,
      default: Date.now,
      index: true,
    },
    payoutBatchId: {
      type: String,
      required: true,
      unique: true, // Guarantees idempotent single daily payout per investment
      index: true,
    },
    status: {
      type: String,
      enum: ['SUCCESS', 'FAILED'],
      default: 'SUCCESS',
    },
  },
  {
    timestamps: true,
  }
);

roiHistorySchema.index({ userId: 1, payoutDate: -1 });

export const ROIHistory = mongoose.model('ROIHistory', roiHistorySchema);
