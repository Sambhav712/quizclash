import { z } from 'zod';
import { ROOM_CODE_LENGTH, TAB_SWITCH_POLICIES } from '../constants/game.constants.js';

export const createRoomSchema = z.object({
  body: z.object({
    topic: z.string().trim().min(1).max(80),
    difficulty: z.string().trim().min(1).max(30),
    totalQuestions: z.coerce.number().int().min(1).max(100).optional(),
    settings: z
      .object({
        chatEnabled: z.boolean().optional(),
        tabSwitchPolicy: z.enum(Object.values(TAB_SWITCH_POLICIES)).optional(),
        maxPlayers: z.coerce.number().int().min(2).max(200).optional(),
      })
      .optional(),
  }),
});

export const joinRoomSchema = z.object({
  body: z.object({
    code: z
      .string()
      .trim()
      .toUpperCase()
      .length(ROOM_CODE_LENGTH, `Room code must be ${ROOM_CODE_LENGTH} characters`),
  }),
});

export const createSoloSchema = z.object({
  body: z.object({
    topic: z.string().trim().min(1).max(80),
    difficulty: z.string().trim().min(1).max(30),
    totalQuestions: z.coerce.number().int().min(1).max(100).optional(),
  }),
});

export const updateRoomSettingsSchema = z.object({
  body: z.object({
    topic: z.string().trim().min(1).max(80).optional(),
    difficulty: z.string().trim().min(1).max(30).optional(),
    totalQuestions: z.coerce.number().int().min(1).max(100).optional(),
  }),
});
