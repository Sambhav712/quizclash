import mongoose from 'mongoose';

const roundSchema = new mongoose.Schema(
  {
    roomId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Room',
      required: true,
    },
    questionIndex: {
      type: Number,
      required: true,
    },
    status: {
      type: String,
      enum: ['open', 'revealing', 'closed'],
      default: 'open',
    },
    openedAt: {
      type: Date,
      required: true,
    },
    deadlineAt: {
      type: Date,
      required: true,
    },
    winnerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    winnerAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: false }
);

roundSchema.index({ roomId: 1, questionIndex: 1 }, { unique: true });

export const Round = mongoose.model('Round', roundSchema);

