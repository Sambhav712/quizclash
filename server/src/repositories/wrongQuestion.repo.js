import { WrongQuestion } from '../models/wrongQuestion.model.js';

export class WrongQuestionRepository {
  async upsertWrong(userId, questionId, wrongOption) {
    return WrongQuestion.findOneAndUpdate(
      { userId, questionId },
      {
        $set: { wrongOption, status: 'pending', masteredAt: null },
        $inc: { wrongCount: 1 },
      },
      { upsert: true, new: true }
    );
  }

  async listByUser(userId, status) {
    const query = { userId };
    if (status === 'pending' || status === 'mastered') {
      query.status = status;
    }
    return WrongQuestion.find(query)
      .populate('questionId', 'publicId topic category difficulty text options')
      .sort({ wrongCount: -1, createdAt: -1 });
  }

  async findOwned(id, userId) {
    return WrongQuestion.findOne({ _id: id, userId }).populate(
      'questionId',
      'publicId topic category difficulty text options'
    );
  }

  async markMastered(id, userId) {
    return WrongQuestion.findOneAndUpdate(
      { _id: id, userId },
      { $set: { status: 'mastered', masteredAt: new Date() } },
      { new: true }
    );
  }
}

