import mongoose from 'mongoose';

const roomPlayerSchema = new mongoose.Schema(
  {
    roomId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Room',
      required: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    status: {
      type: String,
      enum: ['active', 'out', 'left'],
      default: 'active',
    },
    warnings: {
      type: Number,
      default: 0,
    },
    score: {
      type: Number,
      default: 0,
    },
    streak: {
      type: Number,
      default: 0,
    },
    wrongCooldownUntil: {
      type: Date,
      default: null,
    },
    joinedAt: {
      type: Date,
      default: Date.now,
    },
    outReason: {
      type: String,
      default: null,
    },
  },
  { timestamps: false }
);

roomPlayerSchema.index({ roomId: 1, userId: 1 }, { unique: true });
roomPlayerSchema.index({ roomId: 1 });

export const RoomPlayer = mongoose.model('RoomPlayer', roomPlayerSchema);

