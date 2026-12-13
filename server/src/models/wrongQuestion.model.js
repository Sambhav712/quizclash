import mongoose from 'mongoose';

const wrongQuestionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    questionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Question',
      required: true,
    },
    wrongOption: {
      type: Number,
      required: true,
      min: 0,
      max: 3,
    },
    status: {
      type: String,
      enum: ['pending', 'mastered'],
      default: 'pending',
    },
    wrongCount: {
      type: Number,
      default: 1,
    },
    masteredAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

wrongQuestionSchema.index({ userId: 1, questionId: 1 }, { unique: true });
wrongQuestionSchema.index({ userId: 1, status: 1 });

export const WrongQuestion = mongoose.model('WrongQuestion', wrongQuestionSchema);

