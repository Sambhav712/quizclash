import { PDFParse } from 'pdf-parse';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ValidationError } from '../utils/AppError.js';
import { hashQuestionText } from '../utils/hash.js';
import { QUESTION_STATUSES, ROOM_STATUSES } from '../constants/game.constants.js';
import { Question } from '../models/question.model.js';

export function createSoloController({
  roomService,
  gameEngine,
  aiClient = null,
  questionRepo = null,
  roomRepo = null,
}) {
  return {
    createAndStartSolo: asyncHandler(async (req, res) => {
      const { room } = await roomService.createRoom(req.user.id, {
        ...req.body,
        mode: 'solo',
      });
      await gameEngine.startGame(room._id, req.user.id);
      res.status(201).json({
        data: {
          roomId: String(room._id),
          code: room.code,
        },
      });
    }),

    createSoloFromPdf: asyncHandler(async (req, res) => {
      if (!req.file?.buffer) {
        throw new ValidationError('Please upload a PDF file');
      }
      if (!aiClient || !questionRepo || !roomRepo) {
        throw new ValidationError('PDF solo mode is not configured');
      }

      const topic = String(req.body?.topic || 'PDF Study').trim().slice(0, 80) || 'PDF Study';
      const difficulty = String(req.body?.difficulty || 'medium').trim().slice(0, 30) || 'medium';
      const count = Math.min(50, Math.max(1, Number(req.body?.totalQuestions) || 5));

      let pdfText = '';
      const parser = new PDFParse({ data: req.file.buffer });
      try {
        const parsed = await parser.getText();
        pdfText = (parsed?.text || '').trim();
      } finally {
        if (typeof parser.destroy === 'function') {
          await parser.destroy();
        }
      }

      if (!pdfText) {
        throw new ValidationError('Could not extract readable text from the PDF');
      }

      const aiItems = await aiClient.extractQuestionsFromPdfText({
        pdfText,
        topic,
        count,
        difficulty,
        userId: req.user.id,
      });

      const validItems = [];
      const seenHashes = new Set();
      for (const item of aiItems) {
        if (!item.text || !Array.isArray(item.options) || item.options.length !== 4) continue;
        const unique = new Set(item.options.map((o) => String(o).trim().toLowerCase()));
        if (unique.size !== 4) continue;
        const hash = hashQuestionText(item.text);
        if (seenHashes.has(hash)) continue;
        seenHashes.add(hash);
        validItems.push({ ...item, hash });
      }

      if (validItems.length === 0) {
        throw new ValidationError('Could not generate valid questions from this PDF');
      }

      const { room } = await roomService.createRoom(req.user.id, {
        topic,
        difficulty,
        totalQuestions: validItems.length,
        mode: 'solo',
      });

      const questionDocs = validItems.map((item, idx) => ({
        roomId: room._id,
        ownerId: req.user.id,
        topic,
        category: item.category || topic,
        subcategory: item.subcategory || '',
        tags: [topic, item.difficulty || difficulty],
        text: item.text,
        options: item.options,
        difficulty: item.difficulty || difficulty,
        timeLimitSec: item.timeLimitSec || 30,
        orderIndex: idx,
        source: 'pdf',
        status: QUESTION_STATUSES.PUBLISHED,
        isBankQuestion: false,
        hash: item.hash,
      }));

      const insertedQuestions = await questionRepo.insertManyQuestions(questionDocs);
      const answerDocs = insertedQuestions.map((q, idx) => ({
        questionId: q._id,
        correctOption: validItems[idx].correctOption,
        solution: validItems[idx].solution,
        trick: validItems[idx].trick || '',
      }));
      await questionRepo.insertManyAnswers(answerDocs);

      // Persist unique solved PDF questions into the reusable Question Bank for future quizzes on this topic
      try {
        const hashes = validItems.map((item) => item.hash);
        const existingBank = await Question.find({ roomId: null, hash: { $in: hashes } })
          .select('hash')
          .lean();
        const existingSet = new Set(existingBank.map((q) => q.hash));
        const newBankItems = validItems.filter((item) => !existingSet.has(item.hash));
        if (newBankItems.length > 0) {
          const bankQuestionDocs = newBankItems.map((item, idx) => ({
            roomId: null,
            ownerId: req.user.id,
            topic,
            category: item.category || topic,
            subcategory: item.subcategory || '',
            tags: [topic, item.difficulty || difficulty],
            text: item.text,
            options: item.options,
            difficulty: item.difficulty || difficulty,
            timeLimitSec: item.timeLimitSec || 30,
            orderIndex: idx,
            source: 'pdf',
            status: QUESTION_STATUSES.PUBLISHED,
            isBankQuestion: true,
            hash: item.hash,
          }));
          const insertedBank = await questionRepo.insertManyQuestions(bankQuestionDocs);
          const bankAnswerDocs = insertedBank.map((q, idx) => ({
            questionId: q._id,
            correctOption: newBankItems[idx].correctOption,
            solution: newBankItems[idx].solution,
            trick: newBankItems[idx].trick || '',
          }));
          await questionRepo.insertManyAnswers(bankAnswerDocs);
        }
      } catch {
        // Non-fatal: solo room already has its own questions
      }

      await roomRepo.updateById(room._id, {
        $set: {
          status: ROOM_STATUSES.LIVE,
          currentIndex: 0,
          totalQuestions: insertedQuestions.length,
          startedAt: new Date(),
        },
      });

      await gameEngine.openQuestion(room._id, 0);

      res.status(201).json({
        data: {
          roomId: String(room._id),
          code: room.code,
        },
      });
    }),
  };
}
