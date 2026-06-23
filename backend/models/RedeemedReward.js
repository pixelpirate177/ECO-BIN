import mongoose from 'mongoose';

const redeemedRewardSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Redemption must belong to a user'],
    },
    rewardId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Reward',
      required: [true, 'Redemption must reference a reward'],
    },
    creditsSpent: {
      type: Number,
      required: [true, 'Please specify credits spent'],
      min: [0, 'Credits spent cannot be negative'],
    },
    code: {
      type: String,
      required: [true, 'Please provide coupon code'],
      trim: true,
    },
    status: {
      type: String,
      enum: ['pending', 'claimed'],
      default: 'pending',
    },
    redeemedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

// Indexing for user redemption lookups
redeemedRewardSchema.index({ userId: 1, redeemedAt: -1 });

const RedeemedReward = mongoose.model('RedeemedReward', redeemedRewardSchema);
export default RedeemedReward;
