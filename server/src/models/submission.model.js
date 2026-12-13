import mongoose from 'mongoose';

const submissionSchema = new mongoose.Schema(
  {
    roomId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Room',
      required: true,
    },
    questionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Question',
      required: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    chosenOption: {
      type: Number,
      required: true,
      min: 0,
      max: 3,
    },
    isCorrect: {
      type: Boolean,
      required: true,
    },
    pointsDelta: {
      type: Number,
      required: true,
    },
    timeTakenMs: {
      type: Number,
      required: true,
    },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

submissionSchema.index({ roomId: 1, questionId: 1 });
submissionSchema.index({ roomId: 1, userId: 1 });

export const Submission = mongoose.model('Submission', submissionSchema);

