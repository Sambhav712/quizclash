import { NotFoundError } from '../utils/AppError.js';

export class WrongQuestionService {
  constructor(wrongQuestionRepo, questionRepo) {
    this.wrongQuestionRepo = wrongQuestionRepo;
    this.questionRepo = questionRepo;
  }

  async listForUser(userId, status) {
    const items = await this.wrongQuestionRepo.listByUser(userId, status);
    return Promise.all(
      items.map(async (item) => {
        const q = item.questionId;
        const answer = q ? await this.questionRepo.findAnswerByQuestionId(q._id) : null;
        return {
          id: String(item._id),
          wrongOption: item.wrongOption,
          wrongCount: item.wrongCount,
          status: item.status,
          createdAt: item.createdAt,
          masteredAt: item.masteredAt,
          question: q
            ? {
                id: String(q._id),
                topic: q.topic,
                category: q.category,
                difficulty: q.difficulty,
                timeLimitSec: q.timeLimitSec || 30,
                text: q.text,
                options: q.options,
              }
            : null,
          answer: answer
            ? {
                correctOption: answer.correctOption,
                solution: answer.solution,
                trick: answer.trick,
              }
            : null,
        };
      })
    );
  }

  async getOwned(id, userId) {
    const item = await this.wrongQuestionRepo.findOwned(id, userId);
    if (!item) {
      throw new NotFoundError('Wrong question not found');
    }
    return item;
  }

  async markMastered(id, userId) {
    const updated = await this.wrongQuestionRepo.markMastered(id, userId);
    if (!updated) {
      throw new NotFoundError('Wrong question not found');
    }
    return updated;
  }
}

