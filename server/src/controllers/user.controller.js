import { z } from 'zod';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ConflictError, NotFoundError, ValidationError } from '../utils/AppError.js';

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
  };
}
