import { NotFoundError } from '../utils/AppError.js';

export class WrongQuestionService {
  constructor(wrongQuestionRepo, questionRepo, aiClient = null) {
    this.wrongQuestionRepo = wrongQuestionRepo;
    this.questionRepo = questionRepo;
    this.aiClient = aiClient;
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

  async generateVariation(id, userId, difficultyMode = 'same') {
    const item = await this.getOwned(id, userId);
    const q = item.questionId;
    if (!q) throw new NotFoundError('Original question not found');
    if (!this.aiClient) {
      throw new NotFoundError('AI generator not available');
    }

    const variation = await this.aiClient.generateQuestionVariation({
      text: q.text,
      options: q.options,
      difficulty: q.difficulty,
      topic: q.topic,
      timeLimitSec: q.timeLimitSec || 30,
      variationDifficulty: difficultyMode,
      userId,
    });

    return {
      topic: q.topic,
      difficulty: variation.difficulty || q.difficulty,
      timeLimitSec: variation.timeLimitSec || q.timeLimitSec || 30,
      text: variation.text,
      options: variation.options,
      correctOption: variation.correctOption,
      solution: variation.solution,
      trick: variation.trick || '',
    };
  }
}

