import { Question } from '../models/question.model.js';
import { QuestionAnswer } from '../models/questionAnswer.model.js';

export class QuestionRepository {
  async insertManyQuestions(questions) {
    return Question.insertMany(questions, { ordered: false });
  }

  async insertManyAnswers(answers) {
    return QuestionAnswer.insertMany(answers, { ordered: false });
  }

  async findByRoomAndOrder(roomId, orderIndex) {
    return Question.findOne({ roomId, orderIndex }).lean();
  }

  async findById(questionId) {
    return Question.findById(questionId).lean();
  }

  async findAnswerByQuestionId(questionId) {
    return QuestionAnswer.findOne({ questionId }).lean();
  }
}

