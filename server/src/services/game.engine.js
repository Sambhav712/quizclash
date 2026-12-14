import { ForbiddenError, NotFoundError, ValidationError } from '../utils/AppError.js';
import { serverNow } from '../utils/serverTime.js';
import { SOCKET_EVENTS } from '../constants/socket.constants.js';
import { PLAYER_STATUSES, ROOM_STATUSES, ROUND_STATUSES } from '../constants/game.constants.js';

export class GameEngine {
  constructor({
    roomRepo,
    roomPlayerRepo,
    questionRepo,
    submissionRepo,
    wrongQuestionRepo,
    userRepo,
    roundManager,
    scoringService,
    questionService,
    roomService,
    settingsService,
    scheduler,
  }) {
    this.roomRepo = roomRepo;
    this.roomPlayerRepo = roomPlayerRepo;
    this.questionRepo = questionRepo;
    this.submissionRepo = submissionRepo;
    this.wrongQuestionRepo = wrongQuestionRepo;
    this.userRepo = userRepo;
    this.roundManager = roundManager;
    this.scoringService = scoringService;
    this.questionService = questionService;
    this.roomService = roomService;
    this.settingsService = settingsService;
    this.scheduler = scheduler;
    this.io = null;
  }

  attachIo(io) {
    this.io = io;
  }

  async startGame(roomId, hostId) {
    const room = await this.roomRepo.findById(roomId);
    if (!room) throw new NotFoundError('Room not found');
    if (String(room.hostId) !== String(hostId)) {
      throw new ForbiddenError('Only the host can start the game');
    }
    if (room.status !== ROOM_STATUSES.LOBBY) {
      throw new ValidationError('Game has already started');
    }

    const questions = await this.questionService.generateAndStoreForRoom({
      roomId: room._id,
      ownerId: hostId,
      topic: room.topic,
      count: room.totalQuestions,
      difficulty: room.difficulty,
    });

    await this.roomRepo.updateById(room._id, {
      $set: {
        status: ROOM_STATUSES.LIVE,
        currentIndex: 0,
        totalQuestions: questions.length,
        startedAt: new Date(),
      },
    });

    await this.openQuestion(room._id, 0);
    return { started: true, totalQuestions: questions.length };
  }

  async openQuestion(roomId, questionIndex) {
    const question = await this.questionRepo.findByRoomAndOrder(roomId, questionIndex);
    if (!question) {
      return this.finishGame(roomId);
    }

    const round = await this.roundManager.openRound(roomId, questionIndex, question.timeLimitSec);

    if (this.scheduler) {
      await this.scheduler.scheduleCloseRound(
        String(roomId),
        questionIndex,
        question.timeLimitSec * 1000
      );
    }

    if (this.io) {
      this.io.to(String(roomId)).emit(SOCKET_EVENTS.GAME_QUESTION, {
        question: this.questionService.toPublicQuestion(question),
        questionIndex,
        openedAt: round.openedAt.toISOString(),
        deadlineAt: round.deadlineAt.toISOString(),
        serverNow: serverNow(),
      });
    }

    return round;
  }

  async submitAnswer({ roomId, userId, questionId, option }) {
    const now = new Date();
    const room = await this.roomRepo.findById(roomId);
    if (!room || room.status !== ROOM_STATUSES.LIVE) {
      throw new ValidationError('Game is not live');
    }

    const player = await this.roomPlayerRepo.findMember(roomId, userId);
    if (!player || player.status !== PLAYER_STATUSES.ACTIVE) {
      throw new ForbiddenError('You are not an active player in this room');
    }

    if (player.wrongCooldownUntil && player.wrongCooldownUntil > now) {
      return {
        status: 'cooldown',
        cooldownUntil: player.wrongCooldownUntil.toISOString(),
      };
    }

    const question = await this.questionRepo.findByRoomAndOrder(roomId, room.currentIndex);
    if (!question || String(question._id) !== String(questionId)) {
      return { status: 'stale' };
    }

    const round = await this.roundManager.getRound(roomId, room.currentIndex);
    if (!round || round.status !== ROUND_STATUSES.OPEN || round.deadlineAt <= now) {
      return { status: ROUND_STATUSES.CLOSED };
    }

    const existingSubmission = await this.submissionRepo.findByRoomQuestionUser?.(
      roomId,
      question._id,
      userId
    );
    if (existingSubmission) {
      return { status: 'already_answered' };
    }

    const settings = await this.settingsService.getSettings();
    const { answer, isCorrect } = await this.roundManager.checkAnswerCorrect(question._id, option);
    const timeTakenMs = Math.max(0, now.getTime() - round.openedAt.getTime());

    if (!isCorrect) {
      const penalty = this.scoringService.getWrongPenalty(settings);

      await this.roomPlayerRepo.recordWrongAnswer(roomId, userId, penalty, null);
      await this.submissionRepo.create({
        roomId,
        questionId: question._id,
        userId,
        chosenOption: option,
        isCorrect: false,
        pointsDelta: penalty,
        timeTakenMs,
      });
      await this.wrongQuestionRepo.upsertWrong(userId, question._id, option);
      await this.userRepo.incrementStats(userId, { 'stats.wrong': 1 });

      await this.broadcastScoreboard(roomId);

      // If every active player has used their single attempt, reveal immediately
      const [players, questionSubs] = await Promise.all([
        this.roomPlayerRepo.listByRoom(roomId),
        this.submissionRepo.listByQuestion?.(roomId, question._id) || [],
      ]);
      const activeIds = players
        .filter((p) => p.status === PLAYER_STATUSES.ACTIVE)
        .map((p) => String(p.userId?._id || p.userId));
      const answeredSet = new Set((questionSubs || []).map((s) => String(s.userId)));
      if (activeIds.length > 0 && activeIds.every((id) => answeredSet.has(id))) {
        await this.closeRoundOnTimeout(roomId, room.currentIndex);
      }

      return {
        status: 'wrong',
        scoreDelta: penalty,
        cooldownUntil: null,
      };
    }

    const isWinner = await this.roundManager.tryClaimWinner(
      roomId,
      room.currentIndex,
      userId,
      now
    );

    if (!isWinner) {
      return { status: 'late' };
    }

    const pointsDelta = this.scoringService.calculateCorrectPoints({
      difficulty: question.difficulty,
      timeTakenMs,
      timeLimitMs: question.timeLimitSec * 1000,
      currentStreak: player.streak,
      settings,
    });

    const updatedPlayer = await this.roomPlayerRepo.recordCorrectAnswer(
      roomId,
      userId,
      pointsDelta
    );
    await this.submissionRepo.create({
      roomId,
      questionId: question._id,
      userId,
      chosenOption: option,
      isCorrect: true,
      pointsDelta,
      timeTakenMs,
    });
    await this.userRepo.incrementStats(userId, { 'stats.correct': 1 });

    const winnerUser = await this.userRepo.findById(userId);
    if (this.io) {
      this.io.to(String(roomId)).emit(SOCKET_EVENTS.GAME_WINNER, {
        userId: String(userId),
        username: winnerUser?.username || '',
        color: winnerUser?.color || '',
        pointsDelta,
        newScore: updatedPlayer?.score ?? player.score + pointsDelta,
      });
      this.io.to(String(roomId)).emit(SOCKET_EVENTS.GAME_REVEAL, {
        questionIndex: room.currentIndex,
        correctOption: answer.correctOption,
        solution: answer.solution,
        trick: answer.trick,
      });
    }

    await this.broadcastScoreboard(roomId);

    if (this.scheduler) {
      const advanceDelayMs = settings?.game?.roundAdvanceDelayMs ?? 7000;
      await this.scheduler.scheduleAdvanceRound(
        String(roomId),
        room.currentIndex,
        advanceDelayMs
      );
    }

    return { status: 'winner', pointsDelta };
  }

  async closeRoundOnTimeout(roomId, questionIndex) {
    const closed = await this.roundManager.closeOnTimeout(roomId, questionIndex);
    if (!closed) return false;

    const question = await this.questionRepo.findByRoomAndOrder(roomId, questionIndex);
    if (question) {
      const players = await this.roomPlayerRepo.listByRoom(roomId);
      const answeredIds = new Set(
        (await this.submissionRepo.listByQuestion?.(roomId, question._id))?.map((s) =>
          String(s.userId)
        ) || []
      );
      for (const p of players) {
        const uid = String(p.userId?._id || p.userId);
        if (p.status === PLAYER_STATUSES.ACTIVE && !answeredIds.has(uid)) {
          await this.wrongQuestionRepo.upsertWrong(uid, question._id, -1).catch(() => {});
        }
      }

      if (this.io) {
        const answer = await this.questionRepo.findAnswerByQuestionId(question._id);
        if (answer) {
          this.io.to(String(roomId)).emit(SOCKET_EVENTS.GAME_REVEAL, {
            questionIndex,
            correctOption: answer.correctOption,
            solution: answer.solution,
            trick: answer.trick,
            timedOut: true,
          });
        }
      }
    }

    if (this.scheduler) {
      const settings = await this.settingsService.getSettings();
      const advanceDelayMs = settings?.game?.roundAdvanceDelayMs ?? 7000;
      await this.scheduler.scheduleAdvanceRound(String(roomId), questionIndex, advanceDelayMs);
    }
    return true;
  }

  async advanceRound(roomId, expectedIndex) {
    const room = await this.roomRepo.findById(roomId);
    if (!room || room.status !== ROOM_STATUSES.LIVE || room.currentIndex !== expectedIndex) {
      return false;
    }

    await this.roundManager.markClosed(roomId, expectedIndex);
    const nextIndex = expectedIndex + 1;

    if (nextIndex >= room.totalQuestions) {
      await this.finishGame(roomId);
      return true;
    }

    const res = await this.roomRepo.advanceIndexIfMatching(
      roomId,
      expectedIndex,
      ROOM_STATUSES.LIVE
    );
    if (res.modifiedCount === 0) return false;

    await this.openQuestion(roomId, nextIndex);
    return true;
  }

  async finishGame(roomId) {
    const room = await this.roomRepo.updateById(roomId, {
      $set: { status: ROOM_STATUSES.FINISHED, finishedAt: new Date() },
    });
    if (!room) return;

    const players = await this.roomPlayerRepo.listByRoom(roomId);
    if (players.length > 0) {
      const topPlayer = players[0];
      const topUserId = topPlayer.userId?._id || topPlayer.userId;
      await this.userRepo.incrementStats(topUserId, { 'stats.wins': 1 });
      await Promise.all(
        players.map((p) =>
          this.userRepo.incrementStats(p.userId?._id || p.userId, { 'stats.played': 1 })
        )
      );
    }

    if (this.io) {
      this.io.to(String(roomId)).emit(SOCKET_EVENTS.GAME_FINISHED, {
        roomId: String(roomId),
        scoreboard: this.roomService.formatScoreboard(players),
      });
    }
  }

  async broadcastScoreboard(roomId) {
    if (!this.io) return;
    const players = await this.roomPlayerRepo.listByRoom(roomId);
    this.io.to(String(roomId)).emit(SOCKET_EVENTS.GAME_SCOREBOARD, {
      scoreboard: this.roomService.formatScoreboard(players),
    });
  }

  async getSnapshot(roomId, userId) {
    const { room, players } = await this.roomService.getRoomAndPlayers(roomId);
    const member = players.find((p) => String(p.userId?._id || p.userId) === String(userId));
    if (!member) throw new NotFoundError('Room not found');

    let currentQuestion = null;
    let currentRound = null;
    let reveal = null;

    if (room.status === ROOM_STATUSES.LIVE) {
      const q = await this.questionRepo.findByRoomAndOrder(roomId, room.currentIndex);
      const r = await this.roundManager.getRound(roomId, room.currentIndex);
      if (q) currentQuestion = this.questionService.toPublicQuestion(q);
      if (r) {
        currentRound = {
          questionIndex: r.questionIndex,
          status: r.status,
          openedAt: r.openedAt.toISOString(),
          deadlineAt: r.deadlineAt.toISOString(),
        };
        if (r.status === ROUND_STATUSES.REVEALING || r.status === ROUND_STATUSES.CLOSED) {
          const ans = await this.questionRepo.findAnswerByQuestionId(q._id);
          if (ans) {
            reveal = {
              correctOption: ans.correctOption,
              solution: ans.solution,
              trick: ans.trick,
            };
          }
        }
      }
    }

    return {
      room: {
        id: String(room._id),
        publicId: room.publicId,
        code: room.code,
        hostId: String(room.hostId),
        mode: room.mode,
        topic: room.topic,
        difficulty: room.difficulty,
        totalQuestions: room.totalQuestions,
        status: room.status,
        currentIndex: room.currentIndex,
        settings: room.settings,
      },
      scoreboard: this.roomService.formatScoreboard(players),
      me: {
        userId: String(userId),
        status: member.status,
        warnings: member.warnings,
        wrongCooldownUntil: member.wrongCooldownUntil,
      },
      currentQuestion,
      currentRound,
      reveal,
      serverNow: serverNow(),
    };
  }
}
