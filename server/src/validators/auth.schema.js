import { z } from 'zod';

const strongPasswordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .max(128, 'Password too long')
  .regex(/[A-Z]/, 'Password must include at least one uppercase letter')
  .regex(/[a-z]/, 'Password must include at least one lowercase letter')
  .regex(/[0-9]/, 'Password must include at least one number')
  .regex(/[^A-Za-z0-9]/, 'Password must include at least one special character');

export const signupSchema = z.object({
  body: z.object({
    email: z.string().trim().email('Valid email required').max(120),
    username: z
      .string()
      .trim()
      .min(3, 'Username must be at least 3 characters')
      .max(24, 'Username must be at most 24 characters')
      .regex(/^[a-zA-Z0-9_]+$/, 'Username can only contain letters, numbers, and underscores'),
    password: strongPasswordSchema,
  }),
});

export const loginSchema = z.object({
  body: z
    .object({
      username: z.string().trim().min(1).max(120).optional(),
      email: z.string().trim().min(1).max(120).optional(),
      password: z.string().min(1, 'Password required').max(128),
    })
    .refine((data) => Boolean(data.username || data.email), 'Username or email is required'),
});

export const forgotPasswordSchema = z.object({
  body: z.object({
    email: z.string().trim().email('Valid email required').max(120),
  }),
});

export const resetPasswordSchema = z.object({
  body: z.object({
    token: z.string().trim().min(10, 'Invalid reset token').max(256),
    password: strongPasswordSchema,
  }),
});

export const verifyEmailSchema = z.object({
  body: z.object({
    token: z.string().trim().min(10, 'Invalid verification token').max(256),
  }),
});

export const suggestUsernamesSchema = z.object({
  body: z.object({
    email: z.string().trim().email('Valid email required').max(120),
  }),
});
