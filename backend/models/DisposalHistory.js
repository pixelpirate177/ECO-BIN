import mongoose from 'mongoose';

const disposalHistorySchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Disposal must belong to a user'],
    },
    itemType: {
      type: String,
      required: [true, 'Please provide an item type'],
      enum: ['battery', 'phone', 'cable', 'laptop', 'other'],
    },
    creditsEarned: {
      type: Number,
      required: [true, 'Please provide credit earned value'],
      min: [0, 'Credits earned cannot be negative'],
    },
    binId: {
      type: String,
      required: [true, 'Please specify the bin ID where waste was deposited'],
      trim: true,
    },
    weight: {
      type: Number,
      default: 0.1, // weight in kgs
      min: [0, 'Weight cannot be negative'],
    },
    timestamp: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

// Create index for fast leaderboard and user history queries
disposalHistorySchema.index({ userId: 1, timestamp: -1 });

const DisposalHistory = mongoose.model('DisposalHistory', disposalHistorySchema);
export default DisposalHistory;
