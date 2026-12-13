import { AuditLog } from '../models/auditLog.model.js';

export class AuditService {
  async record({ actorId, action, targetType, targetId = '', changes = null, ip = '' }) {
    return AuditLog.create({
      actorId,
      action,
      targetType,
      targetId: String(targetId),
      changes,
      ip,
    });
  }

  async list({ limit = 50, page = 1 } = {}) {
    const skip = (page - 1) * limit;
    const [items, total] = await Promise.all([
      AuditLog.find()
        .populate('actorId', 'username email role')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      AuditLog.countDocuments(),
    ]);
    return { items, total, page, limit };
  }
}

