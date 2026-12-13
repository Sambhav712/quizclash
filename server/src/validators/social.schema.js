import { z } from 'zod';

export const sendFriendRequestSchema = z.object({
  body: z.object({
    targetUserId: z.string().trim().min(1, 'Target user is required'),
  }),
});

