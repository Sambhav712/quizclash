import argon2 from 'argon2';
import { z } from 'zod';
import { asyncHandler } from '../utils/asyncHandler.js';
import { AuthError, ConflictError, NotFoundError, ValidationError } from '../utils/AppError.js';
import { RoomPlayer } from '../models/roomPlayer.model.js';
import { Submission } from '../models/submission.model.js';
import { RefreshToken } from '../models/refreshToken.model.js';
import { EmailToken } from '../models/emailToken.model.js';
import { Friendship } from '../models/friendship.model.js';
import { RoomInvite } from '../models/roomInvite.model.js';
import { WrongQuestion } from '../models/wrongQuestion.model.js';
import { User } from '../models/user.model.js';

const updateMeSchema = z.object({
  username: z
    .string()
    .trim()
    .min(3, 'Username must be at least 3 characters')
    .max(24, 'Username must be at most 24 characters')
    .regex(/^[a-zA-Z0-9_]+$/, 'Username can only contain letters, numbers, and underscores')
    .optional(),
  bio: z.string().trim().max(160, 'Bio must be at most 160 characters').optional(),
  color: z
    .string()
    .trim()
    .regex(/^#[0-9a-fA-F]{6}$/, 'Color must be a valid hex code')
    .optional(),
});

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(128, 'Password too long')
    .regex(/[A-Z]/, 'Password must include at least one uppercase letter')
    .regex(/[a-z]/, 'Password must include at least one lowercase letter')
    .regex(/[0-9]/, 'Password must include at least one number')
    .regex(/[^A-Za-z0-9]/, 'Password must include at least one special character'),
});

export function createUserController(userRepo, authService) {
  return {
    getMe: asyncHandler(async (req, res) => {
      const user = await userRepo.findById(req.user.id);
      if (!user) throw new NotFoundError('User not found');
      res.json({ data: authService.sanitizeUser(user) });
    }),

    updateMe: asyncHandler(async (req, res) => {
      const parsed = updateMeSchema.safeParse(req.body || {});
      if (!parsed.success) {
        throw new ValidationError(parsed.error.issues[0]?.message || 'Invalid profile update');
      }

      const updates = {};
      if (parsed.data.username !== undefined) {
        const existing = await userRepo.findByUsername(parsed.data.username);
        if (existing && String(existing._id) !== String(req.user.id)) {
          throw new ConflictError('Username already taken');
        }
        updates.username = parsed.data.username;
      }
      if (parsed.data.bio !== undefined) updates.bio = parsed.data.bio;
      if (parsed.data.color !== undefined) updates.color = parsed.data.color;

      const updated = await userRepo.updateById(req.user.id, { $set: updates });
      if (!updated) throw new NotFoundError('User not found');
      res.json({ data: authService.sanitizeUser(updated) });
    }),

    changePassword: asyncHandler(async (req, res) => {
      const parsed = changePasswordSchema.safeParse(req.body || {});
      if (!parsed.success) {
        throw new ValidationError(parsed.error.issues[0]?.message || 'Invalid password payload');
      }

      const me = await userRepo.findById(req.user.id);
      if (!me) throw new NotFoundError('User not found');

      const withPass = await userRepo.findByIdentifierWithPassword(me.username);
      if (!withPass) throw new NotFoundError('User not found');

      const isValid = await argon2.verify(withPass.passwordHash, parsed.data.currentPassword);
      if (!isValid) {
        throw new AuthError('Current password is incorrect');
      }

      const newHash = await argon2.hash(parsed.data.newPassword, { type: argon2.argon2id });
      await userRepo.updateById(req.user.id, { $set: { passwordHash: newHash } });
      await RefreshToken.updateMany({ userId: req.user.id }, { $set: { revoked: true } });

      res.json({ data: { updated: true } });
    }),

    deleteMe: asyncHandler(async (req, res) => {
      const uid = req.user.id;
      await Promise.all([
        RefreshToken.deleteMany({ userId: uid }),
        EmailToken.deleteMany({ userId: uid }),
        Friendship.deleteMany({ $or: [{ requester: uid }, { recipient: uid }] }),
        RoomInvite.deleteMany({ $or: [{ senderId: uid }, { recipientId: uid }] }),
        WrongQuestion.deleteMany({ userId: uid }),
        User.deleteOne({ _id: uid }),
      ]);
      res.clearCookie('qc_refresh_token', { path: authService.getAuthCookiePath() });
      res.json({ data: { deleted: true } });
    }),

    getHistory: asyncHandler(async (req, res) => {
      const memberships = await RoomPlayer.find({ userId: req.user.id })
        .populate('roomId', 'topic difficulty mode totalQuestions status finishedAt createdAt')
        .sort({ updatedAt: -1 })
        .limit(30)
        .lean();

      const finished = memberships
        .filter((m) => m.roomId && m.roomId.status === 'finished')
        .slice(0, 10);

      const roomIds = finished.map((m) => m.roomId._id);
      const subs = roomIds.length
        ? await Submission.find({ userId: req.user.id, roomId: { $in: roomIds } }).lean()
        : [];

      const games = finished.map((m) => {
        const rid = String(m.roomId._id);
        const roomSubs = subs.filter((s) => String(s.roomId) === rid);
        const correct = roomSubs.filter((s) => s.isCorrect).length;
        const accuracy = roomSubs.length > 0 ? Math.round((correct / roomSubs.length) * 100) : 0;

        return {
          roomId: rid,
          topic: m.roomId.topic,
          difficulty: m.roomId.difficulty,
          mode: m.roomId.mode,
          totalQuestions: m.roomId.totalQuestions,
          score: m.score ?? 0,
          accuracy,
          finishedAt: m.roomId.finishedAt || m.roomId.createdAt,
        };
      });

      const trend = [...games]
        .reverse()
        .map((g, idx) => ({ label: `G${idx + 1}`, value: g.accuracy }));

      res.json({ data: { games, trend } });
    }),
  };
}
