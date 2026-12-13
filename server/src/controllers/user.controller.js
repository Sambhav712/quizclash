import { asyncHandler } from '../utils/asyncHandler.js';
import { NotFoundError } from '../utils/AppError.js';

export function createUserController(userRepo, authService) {
  return {
    getMe: asyncHandler(async (req, res) => {
      const user = await userRepo.findById(req.user.id);
      if (!user) throw new NotFoundError('User not found');
      res.json({ data: authService.sanitizeUser(user) });
    }),
  };
}

