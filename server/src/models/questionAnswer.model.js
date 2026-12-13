import mongoose from 'mongoose';

// Isolated collection: never populated or returned by normal question APIs
const questionAnswerSchema = new mongoose.Schema(
  {
    questionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Question',
      required: true,
      unique: true,
    },
    correctOption: {
      type: Number,
      required: true,
      min: 0,
      max: 3,
    },
    solution: {
      type: String,
      required: true,
    },
    trick: {
      type: String,
      default: '',
    },
  },
  { timestamps: false }
);

export const QuestionAnswer = mongoose.model('QuestionAnswer', questionAnswerSchema);

