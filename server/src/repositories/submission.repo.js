import { Submission } from '../models/submission.model.js';

export class SubmissionRepository {
  async create(data) {
    return Submission.create(data);
  }

  async findByRoomAndUser(roomId, userId) {
    return Submission.find({ roomId, userId }).populate('questionId', 'topic difficulty timeLimitSec');
  }

  async findByRoom(roomId) {
    return Submission.find({ roomId });
  }

  async listByQuestion(roomId, questionId) {
    return Submission.find({ roomId, questionId }).select('userId').lean();
  }

  async findByRoomQuestionUser(roomId, questionId, userId) {
    return Submission.findOne({ roomId, questionId, userId }).lean();
  }
}

