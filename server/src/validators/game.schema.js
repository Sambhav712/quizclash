import { z } from 'zod';

export const answerPayloadSchema = z.object({
  roomId: z.string().min(1),
  questionId: z.string().min(1),
  option: z.number().int().min(0).max(3),
});

export const visibilityPayloadSchema = z.object({
  roomId: z.string().min(1),
  hidden: z.boolean(),
});

export const roomSocketSchema = z.object({
  roomId: z.string().min(1),
});

