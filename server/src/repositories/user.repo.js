import { User } from '../models/user.model.js';

export class UserRepository {
  async create(data) {
    return User.create(data);
  }

  async findByEmailWithPassword(email) {
    return User.findOne({ email }).select('+passwordHash');
  }

  async findByIdentifierWithPassword(identifier) {
    const value = String(identifier).trim();
    if (value.includes('@')) {
      return User.findOne({ email: value.toLowerCase() }).select('+passwordHash');
    }
    return User.findOne({ username: value }).select('+passwordHash');
  }

  async findByEmail(email) {
    return User.findOne({ email });
  }

  async findByUsername(username) {
    return User.findOne({ username });
  }

  async findById(id) {
    return User.findById(id);
  }

  async updateById(id, update) {
    return User.findByIdAndUpdate(id, update, { new: true });
  }

  async incrementStats(userId, inc) {
    return User.updateOne({ _id: userId }, { $inc: inc });
  }
}

