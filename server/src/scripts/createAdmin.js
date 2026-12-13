import argon2 from 'argon2';
import { z } from 'zod';
import { connectDb, disconnectDb } from '../config/db.js';
import { User } from '../models/user.model.js';
import { ROLES } from '../constants/game.constants.js';
import { logger } from '../config/logger.js';

const adminEnvSchema = z.object({
  ADMIN_EMAIL: z.string().email(),
  ADMIN_USERNAME: z.string().min(3).max(24),
  ADMIN_PASSWORD: z.string().min(8).max(128),
});

async function run() {
  const parsed = adminEnvSchema.safeParse(process.env);
  if (!parsed.success) {
    logger.error(
      { errors: parsed.error.flatten().fieldErrors },
      'ADMIN_EMAIL, ADMIN_USERNAME, and ADMIN_PASSWORD must be set in .env'
    );
    process.exit(1);
  }

  await connectDb();
  const { ADMIN_EMAIL, ADMIN_USERNAME, ADMIN_PASSWORD } = parsed.data;

  const existing = await User.findOne({ email: ADMIN_EMAIL.toLowerCase() });
  if (existing) {
    existing.role = ROLES.ADMIN;
    await existing.save();
    logger.info({ email: existing.email }, 'Existing user promoted to admin');
  } else {
    const passwordHash = await argon2.hash(ADMIN_PASSWORD, { type: argon2.argon2id });
    await User.create({
      email: ADMIN_EMAIL.toLowerCase(),
      username: ADMIN_USERNAME,
      passwordHash,
      role: ROLES.ADMIN,
      emailVerified: true,
    });
    logger.info({ email: ADMIN_EMAIL }, 'First admin account created');
  }

  await disconnectDb();
}

run().catch((err) => {
  logger.error({ err: err.message }, 'Failed to create admin');
  process.exit(1);
});

