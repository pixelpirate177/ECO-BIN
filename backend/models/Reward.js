import mongoose from 'mongoose';

const rewardSchema = new mongoose.Schema(
  {
    rewardName: {
      type: String,
      required: [true, 'Please provide a reward name'],
      trim: true,
      unique: true,
    },
    description: {
      type: String,
      required: [true, 'Please provide a reward description'],
      trim: true,
    },
    requiredCredits: {
      type: Number,
      required: [true, 'Please specify required credits'],
      min: [0, 'Credits cannot be negative'],
    },
    category: {
      type: String,
      required: [true, 'Please specify category'],
      enum: ['canteen', 'bookstore', 'printing', 'gym', 'events', 'other'],
      default: 'other',
    },
    icon: {
      type: String,
      default: 'Gift', // Name of the Lucide React icon
    },
    stock: {
      type: Number,
      default: 100,
      min: [0, 'Stock cannot be negative'],
    },
  },
  {
    timestamps: true,
  }
);

const Reward = mongoose.model('Reward', rewardSchema);
export default Reward;
