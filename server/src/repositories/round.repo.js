import { Round } from '../models/round.model.js';

export class RoundRepository {
  async createRound(data) {
    return Round.create(data);
  }

  async findByRoomAndIndex(roomId, questionIndex) {
    return Round.findOne({ roomId, questionIndex });
  }

  async claimWinnerAtomic(roomId, questionIndex, userId, now = new Date()) {
    return Round.updateOne(
      {
        roomId,
        questionIndex,
        status: 'open',
        winnerId: null,
        deadlineAt: { $gt: now },
      },
      {
        $set: {
          status: 'revealing',
          winnerId: userId,
          winnerAt: now,
        },
      }
    );
  }

  async closeExpiredAtomic(roomId, questionIndex) {
    return Round.updateOne(
      {
        roomId,
        questionIndex,
        status: 'open',
      },
      {
        $set: { status: 'revealing' },
      }
    );
  }

  async markClosed(roomId, questionIndex) {
    return Round.updateOne(
      { roomId, questionIndex, status: 'revealing' },
      { $set: { status: 'closed' } }
    );
  }
}

