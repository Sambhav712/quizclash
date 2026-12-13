import { Room } from '../models/room.model.js';

export class RoomRepository {
  async create(data) {
    return Room.create(data);
  }

  async findById(id) {
    return Room.findById(id);
  }

  async findByPublicId(publicId) {
    return Room.findOne({ publicId });
  }

  async findByCode(code) {
    return Room.findOne({ code: String(code).toUpperCase().trim() });
  }

  async updateById(id, update) {
    return Room.findByIdAndUpdate(id, update, { new: true });
  }

  async advanceIndexIfMatching(roomId, expectedIndex, nextStatus = 'live') {
    return Room.updateOne(
      { _id: roomId, currentIndex: expectedIndex, status: 'live' },
      { $set: { currentIndex: expectedIndex + 1, status: nextStatus } }
    );
  }
}

