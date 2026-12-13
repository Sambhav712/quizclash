import { NotFoundError } from '../utils/AppError.js';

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
    for (const s of userSubmissions) {
      const limitMs = (s.questionId?.timeLimitSec || 30) * 1000;
      if (s.timeTakenMs > limitMs * 0.7 && s.questionId?.topic) {
        if (!slowTopics.includes(s.questionId.topic)) {
          slowTopics.push(s.questionId.topic);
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
      aiSummary,
    };
  }
}

