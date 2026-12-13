import { hashQuestionText } from '../utils/hash.js';
import { ValidationError } from '../utils/AppError.js';
import { QUESTION_STATUSES } from '../constants/game.constants.js';
import { Question } from '../models/question.model.js';

export class QuestionService {
  constructor(questionRepo, aiClient, settingsService) {
    this.questionRepo = questionRepo;
    this.aiClient = aiClient;
    this.settingsService = settingsService;
  }

  /**
   * Loads published questions from the DB Question Bank first, and supplements
   * with AI-generated questions when an AI model & key are configured.
   * Never uses hardcoded questions.
   */
  async generateAndStoreForRoom({ roomId, ownerId, topic, count, difficulty }) {
    const settings = await this.settingsService.getSettings();
    const diffConfig = (settings?.difficulties || []).find((d) => d.key === difficulty);
    const defaultTimeLimit = diffConfig?.timeLimitSec ?? 30;

    const bankQuery = {
      isBankQuestion: true,
      status: QUESTION_STATUSES.PUBLISHED,
      topic,
    };
    if (difficulty && difficulty !== 'mixed') {
      bankQuery.difficulty = difficulty;
    }

    const bankQuestions = await Question.find(bankQuery).limit(count).lean();
    const validItems = [];
    const seenHashes = new Set();

    for (const bq of bankQuestions) {
      const answer = await this.questionRepo.findAnswerByQuestionId(bq._id);
      if (!answer) continue;
      if (seenHashes.has(bq.hash)) continue;
      seenHashes.add(bq.hash);
      validItems.push({
        text: bq.text,
        options: bq.options,
        correctOption: answer.correctOption,
        difficulty: bq.difficulty,
        timeLimitSec: bq.timeLimitSec || defaultTimeLimit,
        solution: answer.solution,
        trick: answer.trick || '',
        category: bq.category || topic,
        subcategory: bq.subcategory || '',
        hash: bq.hash,
        source: bq.source,
      });
    }

    if (validItems.length < count) {
      const needed = count - validItems.length;
      const aiItems = await this.aiClient.generateQuestions({
        topic,
        count: needed,
        difficulty,
        userId: ownerId,
      });

      for (const item of aiItems) {
        const uniqueOptions = new Set(item.options.map((o) => o.trim().toLowerCase()));
        if (uniqueOptions.size !== 4) continue;

        const hash = hashQuestionText(item.text);
        if (seenHashes.has(hash)) continue;
        seenHashes.add(hash);

        validItems.push({
          ...item,
          timeLimitSec: item.timeLimitSec || defaultTimeLimit,
          hash,
          source: 'ai',
        });
      }
    }

    if (validItems.length === 0) {
      throw new ValidationError(
        'No published questions found for this topic in the Question Bank and AI generation is not configured.'
      );
    }

    const questionDocs = validItems.map((item, idx) => ({
      roomId,
      ownerId,
      topic,
      category: item.category || topic,
      subcategory: item.subcategory || '',
      tags: [topic, item.difficulty],
      text: item.text,
      options: item.options,
      difficulty: item.difficulty,
      timeLimitSec: item.timeLimitSec,
      orderIndex: idx,
      source: item.source || 'ai',
      status: QUESTION_STATUSES.PUBLISHED,
      isBankQuestion: false,
      hash: item.hash,
    }));

    const insertedQuestions = await this.questionRepo.insertManyQuestions(questionDocs);

    const answerDocs = insertedQuestions.map((q, idx) => ({
      questionId: q._id,
      correctOption: validItems[idx].correctOption,
      solution: validItems[idx].solution,
      trick: validItems[idx].trick || '',
    }));

    await this.questionRepo.insertManyAnswers(answerDocs);
    return insertedQuestions;
  }

  toPublicQuestion(question) {
    return {
      id: String(question._id),
      publicId: question.publicId,
      topic: question.topic,
      category: question.category,
      subcategory: question.subcategory,
      text: question.text,
      options: question.options,
      difficulty: question.difficulty,
      timeLimitSec: question.timeLimitSec,
      orderIndex: question.orderIndex,
    };
  }
}
