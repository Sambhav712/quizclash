import { ForbiddenError, NotFoundError } from '../utils/AppError.js';
import { Room } from '../models/room.model.js';
import { RoomPlayer } from '../models/roomPlayer.model.js';

export function requireRole(...roles) {
  return (req, _res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return next(new ForbiddenError('Insufficient permissions'));
    }
    return next();
  };
}

export async function requireRoomMember(req, _res, next) {
  const roomId = req.params.id;
  const member = await RoomPlayer.findOne({ roomId, userId: req.user.id });
  if (!member) {
    // Return 404 to prevent leaking room existence (IDOR protection)
    return next(new NotFoundError('Room not found'));
  }
  req.roomMember = member;
  return next();
}

export async function requireRoomHost(req, _res, next) {
  const room = await Room.findById(req.params.id);
  if (!room) {
    return next(new NotFoundError('Room not found'));
  }
  if (String(room.hostId) !== String(req.user.id)) {
    return next(new ForbiddenError('Only the host can perform this action'));
  }
  req.room = room;
  return next();
}

