import { z } from 'zod';

export const sendFriendRequestSchema = z.object({
  body: z.object({
    targetUserId: z.string().trim().min(1, 'Target user is required'),
  }),
});

export const sendRoomInviteSchema = z.object({
  body: z.object({
    targetUserId: z.string().trim().min(1, 'Target user is required'),
    roomId: z.string().trim().min(1, 'Room id is required'),
  }),
});

