import { generateRoomCode } from '../utils/generateRoomCode.js';
import { ConflictError, ForbiddenError, NotFoundError, ValidationError } from '../utils/AppError.js';
import {
  PLAYER_STATUSES,
  ROOM_MODES,
  ROOM_STATUSES,
  TAB_SWITCH_POLICIES,
} from '../constants/game.constants.js';

export class RoomService {
  constructor(roomRepo, roomPlayerRepo, settingsService) {
    this.roomRepo = roomRepo;
    this.roomPlayerRepo = roomPlayerRepo;
    this.settingsService = settingsService;
  }

  async createRoom(hostId, { topic, difficulty, totalQuestions, settings, mode = ROOM_MODES.RACE }) {
    const appSettings = await this.settingsService.getSettings();
    const defaultCount = appSettings?.game?.defaultQuestionCount ?? 5;
    const maxPlayersLimit = appSettings?.game?.maxPlayersPerRoom ?? 20;
    const defaultTabPolicy = appSettings?.game?.tabSwitchPolicy ?? TAB_SWITCH_POLICIES.WARNING_THEN_OUT;
    const chatFlag = appSettings?.featureFlags?.chatEnabled ?? true;

    let room = null;
    for (let attempt = 0; attempt < 5; attempt += 1) {
      const code = generateRoomCode();
      const existing = await this.roomRepo.findByCode(code);
      if (!existing) {
        room = await this.roomRepo.create({
          code,
          hostId,
          mode,
          topic,
          difficulty,
          totalQuestions: totalQuestions ?? defaultCount,
          settings: {
            chatEnabled: settings?.chatEnabled ?? chatFlag,
            tabSwitchPolicy: settings?.tabSwitchPolicy ?? defaultTabPolicy,
            maxPlayers: mode === ROOM_MODES.SOLO ? 1 : Math.min(settings?.maxPlayers ?? maxPlayersLimit, maxPlayersLimit),
          },
        });
        break;
      }
    }

    if (!room) {
      throw new ConflictError('Could not allocate unique room code, please retry');
    }

    await this.roomPlayerRepo.upsertPlayer(room._id, hostId);
    const players = await this.roomPlayerRepo.listByRoom(room._id);
    return { room, players };
  }

  async joinByCode(userId, code) {
    const room = await this.roomRepo.findByCode(code);
    if (!room) {
      throw new NotFoundError('Room not found');
    }
    if (room.status === ROOM_STATUSES.FINISHED) {
      throw new ValidationError('This room has already finished');
    }

    const existingMember = await this.roomPlayerRepo.findMember(room._id, userId);
    if (!existingMember) {
      const players = await this.roomPlayerRepo.listByRoom(room._id);
      const appSettings = await this.settingsService.getSettings();
      const maxPlayers = room.settings?.maxPlayers || appSettings?.game?.maxPlayersPerRoom || 20;
      if (players.length >= maxPlayers) {
        throw new ValidationError('Room is full');
      }
      await this.roomPlayerRepo.upsertPlayer(room._id, userId);
    } else if (existingMember.status === PLAYER_STATUSES.LEFT) {
      await this.roomPlayerRepo.upsertPlayer(room._id, userId);
    }

    const players = await this.roomPlayerRepo.listByRoom(room._id);
    return { room, players };
  }

  async updateSettings(roomId, userId, updates) {
    const room = await this.roomRepo.findById(roomId);
    if (!room) throw new NotFoundError('Room not found');
    if (String(room.hostId) !== String(userId)) {
      throw new ForbiddenError('Only the host can update room settings');
    }
    if (room.status !== ROOM_STATUSES.LOBBY) {
      throw new ValidationError('Settings can only be changed in the lobby');
    }

    const allowed = {};
    if (updates.topic !== undefined) allowed.topic = updates.topic;
    if (updates.difficulty !== undefined) allowed.difficulty = updates.difficulty;
    if (updates.totalQuestions !== undefined) allowed.totalQuestions = updates.totalQuestions;

    return this.roomRepo.updateById(roomId, { $set: allowed });
  }

  async kickPlayer(roomId, hostId, targetUserId) {
    const room = await this.roomRepo.findById(roomId);
    if (!room) throw new NotFoundError('Room not found');
    if (String(room.hostId) !== String(hostId)) {
      throw new ForbiddenError('Only the host can kick players');
    }
    if (String(hostId) === String(targetUserId)) {
      throw new ValidationError('Host cannot kick themselves');
    }
    return this.roomPlayerRepo.markStatus(roomId, targetUserId, PLAYER_STATUSES.OUT, 'kicked');
  }

  async transferHostIfNeeded(roomId, disconnectedUserId) {
    const room = await this.roomRepo.findById(roomId);
    if (!room || room.status === ROOM_STATUSES.FINISHED) return null;
    if (String(room.hostId) !== String(disconnectedUserId)) return null;

    const nextHost = await this.roomPlayerRepo.findOldestActive(roomId, disconnectedUserId);
    if (!nextHost) return null;

    return this.roomRepo.updateById(roomId, { $set: { hostId: nextHost.userId } });
  }

  async getRoomAndPlayers(roomId) {
    const room = await this.roomRepo.findById(roomId);
    if (!room) throw new NotFoundError('Room not found');
    const players = await this.roomPlayerRepo.listByRoom(roomId);
    return { room, players };
  }

  formatScoreboard(players) {
    return players.map((p) => {
      const user = p.userId && typeof p.userId === 'object' ? p.userId : null;
      return {
        userId: user ? String(user._id) : String(p.userId),
        username: user?.username || '',
        color: user?.color || '',
        avatar: user?.avatar || '',
        score: p.score,
        streak: p.streak,
        status: p.status,
        warnings: p.warnings,
      };
    });
  }
}
