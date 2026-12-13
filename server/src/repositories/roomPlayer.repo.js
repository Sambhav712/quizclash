import { RoomPlayer } from '../models/roomPlayer.model.js';

export class RoomPlayerRepository {
  async upsertPlayer(roomId, userId) {
    return RoomPlayer.findOneAndUpdate(
      { roomId, userId },
      {
        $setOnInsert: { roomId, userId, joinedAt: new Date() },
        $set: { status: 'active' },
      },
      { upsert: true, new: true }
    );
  }

  async findMember(roomId, userId) {
    return RoomPlayer.findOne({ roomId, userId });
  }

  async listByRoom(roomId) {
    return RoomPlayer.find({ roomId })
      .populate('userId', 'publicId username avatar color')
      .sort({ score: -1, joinedAt: 1 });
  }

  async findOldestActive(roomId, excludeUserId) {
    return RoomPlayer.findOne({
      roomId,
      status: 'active',
      userId: { $ne: excludeUserId },
    }).sort({ joinedAt: 1 });
  }

  async recordCorrectAnswer(roomId, userId, pointsDelta) {
    return RoomPlayer.findOneAndUpdate(
      { roomId, userId, status: 'active' },
      { $inc: { score: pointsDelta, streak: 1 } },
      { new: true }
    );
  }

  async recordWrongAnswer(roomId, userId, penalty, cooldownUntil) {
    return RoomPlayer.findOneAndUpdate(
      { roomId, userId, status: 'active' },
      {
        $inc: { score: penalty },
        $set: { streak: 0, wrongCooldownUntil: cooldownUntil },
      },
      { new: true }
    );
  }

  async incrementWarning(roomId, userId, maxWarnings) {
    const player = await RoomPlayer.findOneAndUpdate(
      { roomId, userId, status: 'active' },
      { $inc: { warnings: 1 } },
      { new: true }
    );
    if (!player) return null;
    if (player.warnings > maxWarnings) {
      player.status = 'out';
      player.outReason = 'tab_switch';
      await player.save();
    }
    return player;
  }

  async markStatus(roomId, userId, status, outReason = null) {
    return RoomPlayer.findOneAndUpdate(
      { roomId, userId },
      { $set: { status, outReason } },
      { new: true }
    );
  }
}

