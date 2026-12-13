import { z } from 'zod';
import {
  QUESTION_STATUSES,
  REPORT_STATUSES,
  REPORT_TARGET_TYPES,
  ROLES,
  TAB_SWITCH_POLICIES,
} from '../constants/game.constants.js';

export const adminQuestionSchema = z.object({
  body: z.object({
    topic: z.string().trim().min(1).max(80),
    category: z.string().trim().max(80).optional().default(''),
    subcategory: z.string().trim().max(80).optional().default(''),
    tags: z.array(z.string().trim()).optional().default([]),
    text: z.string().trim().min(5).max(1000),
    options: z.array(z.string().trim().min(1)).length(4),
    correctOption: z.coerce.number().int().min(0).max(3),
    difficulty: z.string().trim().min(1).max(30),
    timeLimitSec: z.coerce.number().int().min(5).max(300),
    solution: z.string().trim().min(2).max(2000),
    trick: z.string().trim().max(500).optional().default(''),
    status: z
      .enum(Object.values(QUESTION_STATUSES))
      .optional()
      .default(QUESTION_STATUSES.PUBLISHED),
  }),
});

export const adminQuestionStatusSchema = z.object({
  body: z.object({
    status: z.enum(Object.values(QUESTION_STATUSES)),
  }),
});

export const adminBulkImportSchema = z.object({
  body: z.object({
    format: z.enum(['json', 'csv']),
    data: z.string().min(1),
  }),
});

export const adminTopicSchema = z.object({
  body: z.object({
    name: z.string().trim().min(2).max(80),
    slug: z.string().trim().min(2).max(80).optional(),
    category: z.string().trim().min(2).max(80),
    subcategory: z.string().trim().max(80).optional().default(''),
    tags: z.array(z.string().trim()).optional().default([]),
    isActive: z.boolean().optional().default(true),
  }),
});

export const adminSettingsSchema = z.object({
  body: z.object({
    difficulties: z
      .array(
        z.object({
          key: z.string().trim().min(1),
          label: z.string().trim().min(1),
          points: z.coerce.number().int().min(1),
          timeLimitSec: z.coerce.number().int().min(5),
        })
      )
      .optional(),
    scoring: z
      .object({
        wrongPenalty: z.coerce.number().int().max(0),
        wrongCooldownMs: z.coerce.number().int().min(0),
        speedBonusMaxRatio: z.coerce.number().min(0).max(2),
        streakThreshold: z.coerce.number().int().min(1),
        streakBonusPoints: z.coerce.number().min(0),
      })
      .optional(),
    game: z
      .object({
        maxPlayersPerRoom: z.coerce.number().int().min(1).max(200),
        defaultQuestionCount: z.coerce.number().int().min(1).max(50),
        questionCountOptions: z.array(z.coerce.number().int().min(1).max(50)),
        roundAdvanceDelayMs: z.coerce.number().int().min(1000).max(30000),
        hostDisconnectGraceMs: z.coerce.number().int().min(5000).max(120000),
        tabSwitchPolicy: z.enum(Object.values(TAB_SWITCH_POLICIES)),
        tabSwitchMaxWarnings: z.coerce.number().int().min(0).max(10),
        chatMaxLength: z.coerce.number().int().min(50).max(1000),
      })
      .optional(),
    playerColors: z.array(z.string().trim().min(1)).optional(),
    badges: z.array(z.string().trim().min(1)).optional(),
    announcementText: z.string().max(500).optional(),
    featureFlags: z
      .object({
        chatEnabled: z.boolean(),
        videoEnabled: z.boolean(),
        pdfModeEnabled: z.boolean(),
        soloModeEnabled: z.boolean(),
      })
      .optional(),
    ai: z
      .object({
        model: z.string().trim().max(120),
        fallbackModel: z.string().trim().max(120).optional().default(''),
        dailyQuotaCalls: z.coerce.number().int().min(0),
        timeoutMs: z.coerce.number().int().min(1000).max(60000),
        questionPromptTemplate: z.string().max(2000),
        summaryPromptTemplate: z.string().max(2000),
      })
      .optional(),
  }),
});

export const adminBanUserSchema = z.object({
  body: z.object({
    banned: z.boolean(),
    reason: z.string().trim().max(300).optional().default(''),
  }),
});

export const adminRoleSchema = z.object({
  body: z.object({
    role: z.enum(Object.values(ROLES)),
  }),
});

export const adminResolveReportSchema = z.object({
  body: z.object({
    status: z.enum([REPORT_STATUSES.RESOLVED, REPORT_STATUSES.DISMISSED]),
    resolutionNote: z.string().trim().max(500).optional().default(''),
  }),
});

export const createReportSchema = z.object({
  body: z.object({
    targetType: z.enum(Object.values(REPORT_TARGET_TYPES)),
    targetId: z.string().min(1),
    reason: z.string().trim().min(3).max(500),
  }),
});

