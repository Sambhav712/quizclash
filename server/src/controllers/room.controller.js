import { asyncHandler } from '../utils/asyncHandler.js';
import { NotFoundError, ValidationError } from '../utils/AppError.js';

export function createRoomController({
  roomService,
  gameEngine,
  summaryService,
  chatService,
  emailService = null,
  userRepo = null,
}) {
  return {
    createRoom: asyncHandler(async (req, res) => {
      const { room, players } = await roomService.createRoom(req.user.id, req.body);
      res.status(201).json({
        data: {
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
            settings: room.settings,
          },
          scoreboard: roomService.formatScoreboard(players),
        },
      });
    }),

    joinRoom: asyncHandler(async (req, res) => {
      const { room, players } = await roomService.joinByCode(req.user.id, req.body.code);
      res.json({
        data: {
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
            settings: room.settings,
          },
          scoreboard: roomService.formatScoreboard(players),
        },
      });
    }),

    getState: asyncHandler(async (req, res) => {
      const snapshot = await gameEngine.getSnapshot(req.params.id, req.user.id);
      const messages = await chatService.getRecentMessages(req.params.id);
      res.json({ data: { ...snapshot, messages } });
    }),

    updateSettings: asyncHandler(async (req, res) => {
      const room = await roomService.updateSettings(req.params.id, req.user.id, req.body);
      res.json({ data: room });
    }),

    startRoom: asyncHandler(async (req, res) => {
      const result = await gameEngine.startGame(req.params.id, req.user.id);
      res.json({ data: result });
    }),

    kickPlayer: asyncHandler(async (req, res) => {
      await roomService.kickPlayer(req.params.id, req.user.id, req.params.userId);
      await gameEngine.broadcastScoreboard(req.params.id);
      res.json({ data: { kicked: true } });
    }),

    getReport: asyncHandler(async (req, res) => {
      const report = await summaryService.getRoomResultForUser(req.params.id, req.user.id);
      res.json({ data: report });
    }),

    emailReport: asyncHandler(async (req, res) => {
      if (!emailService || !userRepo) {
        throw new ValidationError('Email service unavailable');
      }
      const user = await userRepo.findById(req.user.id);
      if (!user) throw new NotFoundError('User not found');

      const report = await summaryService.getRoomResultForUser(req.params.id, req.user.id);
      const result = await emailService.sendMatchReportEmail({
        to: user.email,
        username: user.username,
        room: report.room,
        personal: report.personal,
        summary: report.aiSummary,
      });
      if (!result?.sent) {
        throw new ValidationError('Unable to send report email right now.');
      }
      res.json({ data: { sent: true } });
    }),
  };
}

