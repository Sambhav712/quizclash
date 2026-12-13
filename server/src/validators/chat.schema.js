import { z } from 'zod';
import { CHAT_KINDS } from '../constants/game.constants.js';

export const chatSendSchema = z
  .object({
    roomId: z.string().min(1),
    body: z.string().trim().min(1).max(300).optional(),
    ciphertext: z.string().min(1).max(4000).optional(),
    iv: z.string().min(1).max(200).optional(),
    keyVersion: z.number().int().min(1).optional(),
    kind: z.enum([CHAT_KINDS.CHAT, CHAT_KINDS.SOLUTION]).optional().default(CHAT_KINDS.CHAT),
  })
  .refine(
    (data) => Boolean(data.body) || (Boolean(data.ciphertext) && Boolean(data.iv)),
    'Message must contain either body or ciphertext+iv'
  );

export const chatHelpSchema = z.object({
  roomId: z.string().min(1),
  questionId: z.string().min(1),
});

export const e2eePubkeySchema = z.object({
  roomId: z.string().min(1),
  publicKeyJwk: z.record(z.unknown()),
});

export const e2eeWrappedKeySchema = z.object({
  roomId: z.string().min(1),
  targetUserId: z.string().min(1),
  wrappedKey: z.string().min(1).max(2000),
  iv: z.string().min(1).max(200),
  keyVersion: z.number().int().min(1),
  senderPublicKeyJwk: z.record(z.unknown()),
});
