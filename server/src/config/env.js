import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']),
  PORT: z.coerce.number().int().positive().default(10000),
  API_BASE_PATH: z.string().startsWith('/'),
  CLIENT_ORIGIN: z.string().url(),
  MONGODB_URI: z.string().min(1),
  REDIS_URL: z.string().optional().default(''),
  JWT_ACCESS_SECRET: z.string().min(16),
  JWT_ACCESS_EXPIRES_IN: z.string().min(1),
  JWT_ISSUER: z.string().min(1),
  JWT_AUDIENCE: z.string().min(1),
  REFRESH_TOKEN_TTL_DAYS: z.coerce.number().int().positive(),
  COOKIE_SECURE: z
    .string()
    .transform((v) => v === 'true'),
  COOKIE_SAMESITE: z.enum(['strict', 'lax', 'none']),
  GROQ_API_KEY: z.string().optional().default(''),
  GROQ_API_URL: z.string().url().optional().default('https://api.groq.com/openai/v1/chat/completions'),
  GROQ_MODEL: z.string().optional().default(''),
  OPENROUTER_API_KEY: z.string().optional().default(''),
  OPENROUTER_API_URL: z
    .string()
    .url()
    .optional()
    .default('https://openrouter.ai/api/v1/chat/completions'),
  OPENROUTER_MODEL: z
    .string()
    .optional()
    .default('nvidia/nemotron-3-ultra-550b-a55b:free'),
  BREVO_API_KEY: z.string().optional().default(''),
  BREVO_SMTP_LOGIN: z.string().optional().default(''),
  BREVO_SENDER_EMAIL: z.string().optional().default(''),
  BREVO_SENDER_NAME: z.string().optional().default('QuizClash'),
  WEBRTC_ICE_SERVERS_JSON: z.string().optional().default(''),
});

const parsed = envSchema.safeParse(process.env);
if (!parsed.success) {
  console.error('Invalid or missing environment configuration:', parsed.error.flatten().fieldErrors);
  process.exit(1);
}

export const env = parsed.data;
