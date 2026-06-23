import mongoose from 'mongoose';

const fillHistorySchema = new mongoose.Schema({
  fillLevel: {
    type: Number,
    required: true,
  },
  timestamp: {
    type: Date,
    default: Date.now,
  },
});

const binSchema = new mongoose.Schema(
  {
    binId: {
      type: String,
      required: [true, 'Please provide a unique bin ID'],
      unique: true,
      trim: true,
    },
    location: {
      type: String,
      required: [true, 'Please provide bin placement location'],
      trim: true,
    },
    status: {
      type: String,
      enum: ['online', 'offline'],
      default: 'online',
    },
    fillLevel: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },
    lastDisposal: {
      type: Date,
      default: Date.now,
    },
    fillHistory: [fillHistorySchema],
  },
  {
    timestamps: true,
  }
);

const Bin = mongoose.model('Bin', binSchema);
export default Bin;
