import mongoose from 'mongoose';

const aiUsageSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    day: {
      type: String,
      required: true,
    },
    calls: {
      type: Number,
      default: 0,
    },
    tokens: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: false }
);

aiUsageSchema.index({ userId: 1, day: 1 }, { unique: true });

export const AiUsage = mongoose.model('AiUsage', aiUsageSchema);

