import { Question } from '../models/question.model.js';
import { QuestionAnswer } from '../models/questionAnswer.model.js';
import { NotFoundError } from '../utils/AppError.js';

function buildQuestionTimingFeedback({ q, sub }) {
  const limitSec = q.timeLimitSec || 30;
  const limitMs = limitSec * 1000;

  if (!sub) {
    return {
      status: 'missed',
      tip: `You ran out of the ${limitSec}s limit. Practice spotting the core concept faster and eliminate two distractors early.`,
    };
  }

  const takenSec = Math.round(sub.timeTakenMs / 100) / 10;
  const ratio = sub.timeTakenMs / limitMs;

  if (!sub.isCorrect) {
    return {
      status: 'wrong',
      tip: `Answered incorrectly in ${takenSec}s (limit ${limitSec}s). Slow down slightly to verify edge cases before locking in.`,
    };
  }

  if (ratio > 0.7) {
    const targetSec = Math.max(5, Math.round(limitSec * 0.55));
    return {
      status: 'slow',
      tip: `Solved in ${takenSec}s out of ${limitSec}s. You can genuinely trim this down toward ~${targetSec}s by recognizing the pattern earlier.`,
    };
  }

  if (ratio <= 0.4) {
    return {
      status: 'fast',
      tip: `Great pace — solved accurately in ${takenSec}s (${limitSec}s budget).`,
    };
  }

  return {
    status: 'optimal',
    tip: `Solid timing (${takenSec}s / ${limitSec}s) with an accurate solve.`,
  };
}

export class SummaryService {
  constructor(roomRepo, roomPlayerRepo, submissionRepo, aiClient) {
    this.roomRepo = roomRepo;
    this.roomPlayerRepo = roomPlayerRepo;
    this.submissionRepo = submissionRepo;
    this.aiClient = aiClient;
  }

  async getRoomResultForUser(roomId, userId) {
    const room = await this.roomRepo.findById(roomId);
    if (!room) throw new NotFoundError('Room not found');

    const member = await this.roomPlayerRepo.findMember(roomId, userId);
    if (!member) throw new NotFoundError('Room not found');

    const players = await this.roomPlayerRepo.listByRoom(roomId);
    const allSubmissions = await this.submissionRepo.findByRoom(roomId);
    const userSubmissions = await this.submissionRepo.findByRoomAndUser(roomId, userId);
    const roomQuestions = await Question.find({ roomId }).sort({ orderIndex: 1 }).lean();
    const answers = await QuestionAnswer.find({
      questionId: { $in: roomQuestions.map((q) => q._id) },
    }).lean();
    const answerByQ = new Map(answers.map((a) => [String(a.questionId), a]));

    const subByQ = new Map();
    for (const s of userSubmissions) {
      const qid = String(s.questionId?._id || s.questionId);
      const prev = subByQ.get(qid);
      if (!prev || s.isCorrect) subByQ.set(qid, s);
    }

    const questionBreakdown = roomQuestions.map((q, idx) => {
      const qid = String(q._id);
      const sub = subByQ.get(qid) || null;
      const ans = answerByQ.get(qid) || null;
      const feedback = buildQuestionTimingFeedback({ q, sub });

      return {
        questionId: qid,
        orderIndex: idx + 1,
        text: q.text,
        topic: q.topic,
        difficulty: q.difficulty,
        timeLimitSec: q.timeLimitSec || 30,
        timeTakenMs: sub ? sub.timeTakenMs : null,
        isCorrect: Boolean(sub?.isCorrect),
        status: feedback.status,
        tip: feedback.tip,
        correctOptionText:
          ans && Array.isArray(q.options) ? q.options[ans.correctOption] || '' : '',
        trick: ans?.trick || '',
      };
    });

    const ranking = players.map((p, idx) => {
      const u = p.userId && typeof p.userId === 'object' ? p.userId : null;
      const uid = u ? String(u._id) : String(p.userId);
      const subs = allSubmissions.filter((s) => String(s.userId) === uid);
      const correctSubs = subs.filter((s) => s.isCorrect);
      const fastestMs =
        correctSubs.length > 0 ? Math.min(...correctSubs.map((s) => s.timeTakenMs)) : null;

      return {
        rank: idx + 1,
        userId: uid,
        username: u?.username || '',
        color: u?.color || '',
        score: p.score,
        status: p.status,
        accuracy: subs.length > 0 ? Math.round((correctSubs.length / subs.length) * 100) : 0,
        fastestSolveMs: fastestMs,
      };
    });

    const correctCount = userSubmissions.filter((s) => s.isCorrect).length;
    const totalAnswered = userSubmissions.length;
    const avgTimeMs =
      totalAnswered > 0
        ? userSubmissions.reduce((acc, s) => acc + s.timeTakenMs, 0) / totalAnswered
        : 0;

    const slowTopics = [];
    for (const item of questionBreakdown) {
      if (item.status === 'slow' || item.status === 'missed') {
        if (item.topic && !slowTopics.includes(item.topic)) {
          slowTopics.push(item.topic);
        }
      }
    }

    const aiSummary = await this.aiClient.generateEndSummary({
      topic: room.topic,
      stats: {
        totalAnswered,
        correct: correctCount,
        avgTimeMs,
        slowTopics,
      },
    });

    const improvableCount = questionBreakdown.filter(
      (q) => q.status === 'slow' || q.status === 'missed'
    ).length;

    const recommendations = [...(aiSummary.suggestions || [])];
    if (improvableCount > 0) {
      recommendations.push(
        `${improvableCount} question(s) took longer than 70% of their time budget or timed out — review the per-question tips below to build speed.`
      );
    }

    return {
      room: {
        id: String(room._id),
        code: room.code,
        topic: room.topic,
        mode: room.mode,
        difficulty: room.difficulty,
        totalQuestions: room.totalQuestions,
        status: room.status,
      },
      ranking,
      personal: {
        score: member.score,
        totalAnswered,
        correct: correctCount,
        wrong: totalAnswered - correctCount,
        accuracy: totalAnswered > 0 ? Math.round((correctCount / totalAnswered) * 100) : 0,
        avgTimeMs: Math.round(avgTimeMs),
      },
      questionBreakdown,
      aiSummary: {
        ...aiSummary,
        recommendations,
      },
    };
  }
}
