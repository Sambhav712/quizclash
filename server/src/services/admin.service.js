import { PDFParse } from 'pdf-parse';
import { Question } from '../models/question.model.js';
import { QuestionAnswer } from '../models/questionAnswer.model.js';
import { Topic } from '../models/topic.model.js';
import { User } from '../models/user.model.js';
import { Room } from '../models/room.model.js';
import { RoomPlayer } from '../models/roomPlayer.model.js';
import { Submission } from '../models/submission.model.js';
import { Report } from '../models/report.model.js';
import { AiUsage } from '../models/aiUsage.model.js';
import { hashQuestionText } from '../utils/hash.js';
import {
  PLAYER_STATUSES,
  QUESTION_STATUSES,
  ROOM_STATUSES,
} from '../constants/game.constants.js';
import { NotFoundError, ValidationError } from '../utils/AppError.js';

export class AdminService {
  constructor(settingsService, auditService, aiClient) {
    this.settingsService = settingsService;
    this.auditService = auditService;
    this.aiClient = aiClient;
  }

  // --- Question Bank ---
  async listQuestions({ topic, difficulty, status, search, page = 1, limit = 25 }) {
    const query = { isBankQuestion: true };
    if (topic) query.topic = topic;
    if (difficulty) query.difficulty = difficulty;
    if (status) query.status = status;
    if (search) query.text = { $regex: search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' };

    const skip = (page - 1) * limit;
    const [questions, total] = await Promise.all([
      Question.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      Question.countDocuments(query),
    ]);

    const items = await Promise.all(
      questions.map(async (q) => {
        const answer = await QuestionAnswer.findOne({ questionId: q._id }).lean();
        return {
          ...q,
          id: String(q._id),
          correctOption: answer?.correctOption ?? null,
          solution: answer?.solution ?? '',
          trick: answer?.trick ?? '',
        };
      })
    );

    return { items, total, page, limit };
  }

  async createQuestion(actorId, payload, ip) {
    const hash = hashQuestionText(payload.text);
    const question = await Question.create({
      roomId: null,
      ownerId: actorId,
      topic: payload.topic,
      category: payload.category || payload.topic,
      subcategory: payload.subcategory || '',
      tags: payload.tags || [],
      text: payload.text,
      options: payload.options,
      difficulty: payload.difficulty,
      timeLimitSec: payload.timeLimitSec,
      orderIndex: 0,
      source: 'admin',
      status: payload.status || QUESTION_STATUSES.PUBLISHED,
      isBankQuestion: true,
      hash,
    });

    await QuestionAnswer.create({
      questionId: question._id,
      correctOption: payload.correctOption,
      solution: payload.solution,
      trick: payload.trick || '',
    });

    await this.auditService.record({
      actorId,
      action: 'QUESTION_CREATED',
      targetType: 'question',
      targetId: question._id,
      changes: { topic: payload.topic, difficulty: payload.difficulty },
      ip,
    });

    return question;
  }

  async updateQuestion(actorId, questionId, payload, ip) {
    const question = await Question.findOne({ _id: questionId, isBankQuestion: true });
    if (!question) throw new NotFoundError('Question not found');

    question.topic = payload.topic;
    question.category = payload.category || payload.topic;
    question.subcategory = payload.subcategory || '';
    question.tags = payload.tags || [];
    question.text = payload.text;
    question.options = payload.options;
    question.difficulty = payload.difficulty;
    question.timeLimitSec = payload.timeLimitSec;
    question.status = payload.status || question.status;
    question.hash = hashQuestionText(payload.text);
    await question.save();

    await QuestionAnswer.findOneAndUpdate(
      { questionId: question._id },
      {
        $set: {
          correctOption: payload.correctOption,
          solution: payload.solution,
          trick: payload.trick || '',
        },
      },
      { upsert: true }
    );

    await this.auditService.record({
      actorId,
      action: 'QUESTION_UPDATED',
      targetType: 'question',
      targetId: question._id,
      ip,
    });

    return question;
  }

  async updateQuestionStatus(actorId, questionId, status, ip) {
    const question = await Question.findOneAndUpdate(
      { _id: questionId, isBankQuestion: true },
      { $set: { status } },
      { new: true }
    );
    if (!question) throw new NotFoundError('Question not found');

    await this.auditService.record({
      actorId,
      action: 'QUESTION_STATUS_CHANGED',
      targetType: 'question',
      targetId: questionId,
      changes: { status },
      ip,
    });
    return question;
  }

  async deleteQuestion(actorId, questionId, ip) {
    const question = await Question.findOneAndDelete({ _id: questionId, isBankQuestion: true });
    if (!question) throw new NotFoundError('Question not found');
    await QuestionAnswer.deleteOne({ questionId });

    await this.auditService.record({
      actorId,
      action: 'QUESTION_DELETED',
      targetType: 'question',
      targetId: questionId,
      ip,
    });
    return { deleted: true };
  }

  async bulkImportQuestions(actorId, { format, data }, ip) {
    let items = [];
    if (format === 'json') {
      try {
        const parsed = JSON.parse(data);
        items = Array.isArray(parsed) ? parsed : parsed.questions || [];
      } catch {
        throw new ValidationError('Invalid JSON payload');
      }
    } else {
      const lines = data
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean);
      // CSV columns: topic,difficulty,timeLimitSec,text,opt1,opt2,opt3,opt4,correctOption,solution,trick
      for (const line of lines.slice(1)) {
        const cols = line.split(',').map((c) => c.trim());
        if (cols.length < 10) continue;
        items.push({
          topic: cols[0],
          difficulty: cols[1],
          timeLimitSec: Number(cols[2]) || 30,
          text: cols[3],
          options: [cols[4], cols[5], cols[6], cols[7]],
          correctOption: Number(cols[8]) || 0,
          solution: cols[9],
          trick: cols[10] || '',
          status: QUESTION_STATUSES.PUBLISHED,
        });
      }
    }

    let imported = 0;
    for (const item of items) {
      if (!item.text || !Array.isArray(item.options) || item.options.length !== 4) continue;
      try {
        await this.createQuestion(actorId, item, ip);
        imported += 1;
      } catch {
        // Skip duplicates
      }
    }

    await this.auditService.record({
      actorId,
      action: 'QUESTIONS_BULK_IMPORTED',
      targetType: 'question',
      changes: { format, imported },
      ip,
    });

    return { imported };
  }

  async importQuestionsFromPdf(
    actorId,
    { fileBuffer, topic, count = 10, difficulty = 'medium', status = QUESTION_STATUSES.PUBLISHED },
    ip
  ) {
    const parser = new PDFParse({ data: fileBuffer });
    let pdfText = '';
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

    const aiItems = await this.aiClient.extractQuestionsFromPdfText({
      pdfText,
      topic: topic || 'General',
      count: Number(count) || 10,
      difficulty: difficulty || 'medium',
      userId: actorId,
    });

    let imported = 0;
    for (const item of aiItems) {
      if (!item.text || !Array.isArray(item.options) || item.options.length !== 4) continue;
      const uniqueOptions = new Set(item.options.map((o) => String(o).trim().toLowerCase()));
      if (uniqueOptions.size !== 4) continue;
      try {
        await this.createQuestion(
          actorId,
          {
            topic: topic || item.category || 'General',
            category: item.category || topic || 'General',
            subcategory: item.subcategory || '',
            text: item.text,
            options: item.options,
            correctOption: item.correctOption,
            difficulty: item.difficulty || difficulty || 'medium',
            timeLimitSec: item.timeLimitSec || 30,
            solution: item.solution,
            trick: item.trick || '',
            status,
          },
          ip
        );
        imported += 1;
      } catch {
        // Skip duplicate questions
      }
    }

    await this.auditService.record({
      actorId,
      action: 'QUESTIONS_IMPORTED_FROM_PDF',
      targetType: 'question',
      changes: { topic, imported },
      ip,
    });

    return { imported, totalExtracted: aiItems.length };
  }

  // --- Topics ---
  async listTopics() {
    return Topic.find().sort({ category: 1, name: 1 }).lean();
  }

  async createTopic(actorId, payload, ip) {
    const slug =
      payload.slug ||
      payload.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
    const topic = await Topic.create({ ...payload, slug });
    await this.auditService.record({
      actorId,
      action: 'TOPIC_CREATED',
      targetType: 'topic',
      targetId: topic._id,
      changes: { name: topic.name },
      ip,
    });
    return topic;
  }

  async updateTopic(actorId, topicId, payload, ip) {
    const topic = await Topic.findByIdAndUpdate(topicId, { $set: payload }, { new: true });
    if (!topic) throw new NotFoundError('Topic not found');
    await this.auditService.record({
      actorId,
      action: 'TOPIC_UPDATED',
      targetType: 'topic',
      targetId: topicId,
      changes: payload,
      ip,
    });
    return topic;
  }

  async deleteTopic(actorId, topicId, ip) {
    const topic = await Topic.findByIdAndDelete(topicId);
    if (!topic) throw new NotFoundError('Topic not found');
    await this.auditService.record({
      actorId,
      action: 'TOPIC_DELETED',
      targetType: 'topic',
      targetId: topicId,
      ip,
    });
    return { deleted: true };
  }

  // --- Settings ---
  async getSettings() {
    return this.settingsService.getSettings();
  }

  async updateSettings(actorId, payload, ip) {
    const updated = await this.settingsService.updateSettings(payload);
    await this.auditService.record({
      actorId,
      action: 'SETTINGS_UPDATED',
      targetType: 'settings',
      targetId: 'global',
      changes: Object.keys(payload),
      ip,
    });
    return updated;
  }

  // --- Users ---
  async listUsers({ search, page = 1, limit = 25 }) {
    const query = {};
    if (search) {
      const safe = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      query.$or = [
        { username: { $regex: safe, $options: 'i' } },
        { email: { $regex: safe, $options: 'i' } },
      ];
    }
    const skip = (page - 1) * limit;
    const [items, total] = await Promise.all([
      User.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      User.countDocuments(query),
    ]);
    return { items, total, page, limit };
  }

  async setUserBan(actorId, targetUserId, { banned, reason }, ip) {
    const user = await User.findByIdAndUpdate(
      targetUserId,
      {
        $set: {
          banned,
          banReason: banned ? reason : '',
          bannedAt: banned ? new Date() : null,
        },
      },
      { new: true }
    );
    if (!user) throw new NotFoundError('User not found');

    await this.auditService.record({
      actorId,
      action: banned ? 'USER_BANNED' : 'USER_UNBANNED',
      targetType: 'user',
      targetId: targetUserId,
      changes: { banned, reason },
      ip,
    });
    return user;
  }

  async setUserRole(actorId, targetUserId, role, ip) {
    const user = await User.findByIdAndUpdate(
      targetUserId,
      { $set: { role } },
      { new: true }
    );
    if (!user) throw new NotFoundError('User not found');

    await this.auditService.record({
      actorId,
      action: 'USER_ROLE_CHANGED',
      targetType: 'user',
      targetId: targetUserId,
      changes: { role },
      ip,
    });
    return user;
  }

  async getUserActivity(targetUserId) {
    const [user, rooms, submissions] = await Promise.all([
      User.findById(targetUserId).lean(),
      RoomPlayer.find({ userId: targetUserId }).populate('roomId', 'code topic mode status').lean(),
      Submission.find({ userId: targetUserId }).sort({ createdAt: -1 }).limit(30).lean(),
    ]);
    if (!user) throw new NotFoundError('User not found');
    return { user, rooms, submissions };
  }

  // --- Rooms ---
  async listRooms({ status, page = 1, limit = 25 }) {
    const query = {};
    if (status) query.status = status;
    const skip = (page - 1) * limit;
    const [items, total] = await Promise.all([
      Room.find(query)
        .populate('hostId', 'username email')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Room.countDocuments(query),
    ]);
    return { items, total, page, limit };
  }

  async endRoom(actorId, roomId, ip) {
    const room = await Room.findByIdAndUpdate(
      roomId,
      { $set: { status: ROOM_STATUSES.FINISHED, finishedAt: new Date() } },
      { new: true }
    );
    if (!room) throw new NotFoundError('Room not found');
    await this.auditService.record({
      actorId,
      action: 'ROOM_ENDED',
      targetType: 'room',
      targetId: roomId,
      ip,
    });
    return room;
  }

  async removePlayerFromRoom(actorId, roomId, targetUserId, ip) {
    const member = await RoomPlayer.findOneAndUpdate(
      { roomId, userId: targetUserId },
      { $set: { status: PLAYER_STATUSES.OUT, outReason: 'admin_removed' } },
      { new: true }
    );
    if (!member) throw new NotFoundError('Player not found in room');
    await this.auditService.record({
      actorId,
      action: 'ROOM_PLAYER_REMOVED',
      targetType: 'room',
      targetId: roomId,
      changes: { targetUserId },
      ip,
    });
    return member;
  }

  // --- Reports ---
  async listReports({ status, targetType }) {
    const query = {};
    if (status) query.status = status;
    if (targetType) query.targetType = targetType;
    return Report.find(query)
      .populate('reporterId', 'username email')
      .populate('reviewedBy', 'username')
      .sort({ createdAt: -1 })
      .lean();
  }

  async resolveReport(actorId, reportId, { status, resolutionNote }, ip) {
    const report = await Report.findByIdAndUpdate(
      reportId,
      {
        $set: {
          status,
          resolutionNote,
          reviewedBy: actorId,
          reviewedAt: new Date(),
        },
      },
      { new: true }
    );
    if (!report) throw new NotFoundError('Report not found');

    await this.auditService.record({
      actorId,
      action: 'REPORT_REVIEWED',
      targetType: 'report',
      targetId: reportId,
      changes: { status, resolutionNote },
      ip,
    });
    return report;
  }

  // --- Analytics ---
  async getAnalytics() {
    const [totalUsers, totalRooms, liveRooms, totalQuestions, openReports, aiAgg, topicAccuracy] =
      await Promise.all([
        User.countDocuments(),
        Room.countDocuments(),
        Room.countDocuments({ status: ROOM_STATUSES.LIVE }),
        Question.countDocuments({ isBankQuestion: true }),
        Report.countDocuments({ status: 'open' }),
        AiUsage.aggregate([{ $group: { _id: null, calls: { $sum: '$calls' }, tokens: { $sum: '$tokens' } } }]),
        Submission.aggregate([
          {
            $lookup: {
              from: 'questions',
              localField: 'questionId',
              foreignField: '_id',
              as: 'q',
            },
          },
          { $unwind: '$q' },
          {
            $group: {
              _id: '$q.topic',
              total: { $sum: 1 },
              correct: { $sum: { $cond: ['$isCorrect', 1, 0] } },
            },
          },
          { $sort: { total: -1 } },
        ]),
      ]);

    return {
      totalUsers,
      totalRooms,
      liveRooms,
      totalQuestions,
      openReports,
      aiCalls: aiAgg[0]?.calls ?? 0,
      aiTokens: aiAgg[0]?.tokens ?? 0,
      topicAccuracy: topicAccuracy.map((t) => ({
        topic: t._id,
        total: t.total,
        correct: t.correct,
        accuracy: t.total > 0 ? Math.round((t.correct / t.total) * 100) : 0,
      })),
    };
  }
}

