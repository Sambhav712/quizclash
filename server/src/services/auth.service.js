import crypto from 'node:crypto';
import argon2 from 'argon2';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { RefreshToken } from '../models/refreshToken.model.js';
import { EmailToken } from '../models/emailToken.model.js';
import { logger } from '../config/logger.js';
import { AuthError, ConflictError, ForbiddenError, NotFoundError, ValidationError } from '../utils/AppError.js';
import { generateRandomToken, sha256 } from '../utils/hash.js';
import { API_ROUTES } from '../constants/routes.constants.js';

export class AuthService {
  constructor(userRepo, settingsService, emailService = null, aiClient = null) {
    this.userRepo = userRepo;
    this.settingsService = settingsService;
    this.emailService = emailService;
    this.aiClient = aiClient;
  }

  async suggestUsernames(email) {
    const candidates = this.aiClient ? await this.aiClient.suggestUsernames({ email }) : [];
    const available = [];
    for (const name of candidates) {
      const existing = await this.userRepo.findByUsername(name);
      if (!existing) available.push(name);
    }
    return available.slice(0, 5);
  }

  async signup({ email, username, password }, userAgent = '') {
    const existingEmail = await this.userRepo.findByEmail(email);
    if (existingEmail) {
      throw new ConflictError('Email already registered');
    }
    const existingUsername = await this.userRepo.findByUsername(username);
    if (existingUsername) {
      throw new ConflictError('Username already taken');
    }

    const settings = this.settingsService ? await this.settingsService.getSettings() : null;
    const palette = settings?.playerColors?.length ? settings.playerColors : [];
    const color =
      palette.length > 0 ? palette[crypto.randomInt(0, palette.length)] : '';

    const passwordHash = await argon2.hash(password, { type: argon2.argon2id });
    const user = await this.userRepo.create({
      email,
      username,
      passwordHash,
      color,
      provider: 'local',
    });

    if (this.emailService) {
      this.createAndSendEmailToken(user, 'verify_email', 24 * 60).catch((err) => {
        logger.warn({ err: err.message, userId: String(user._id) }, 'Verification email send failed');
      });
    }

    const tokens = await this.issueTokenPair(user, userAgent);
    return { user: this.sanitizeUser(user), ...tokens };
  }

  async createAndSendEmailToken(user, type, ttlMinutes) {
    const rawToken = generateRandomToken();
    const tokenHash = sha256(rawToken);
    const expiresAt = new Date(Date.now() + ttlMinutes * 60 * 1000);

    await EmailToken.updateMany(
      { userId: user._id, type, usedAt: null },
      { $set: { usedAt: new Date() } }
    );
    await EmailToken.create({
      userId: user._id,
      type,
      tokenHash,
      expiresAt,
    });

    if (!this.emailService) return { sent: false };
    if (type === 'verify_email') {
      return this.emailService.sendVerificationEmail({
        to: user.email,
        username: user.username,
        token: rawToken,
      });
    }
    return this.emailService.sendPasswordResetEmail({
      to: user.email,
      username: user.username,
      token: rawToken,
    });
  }

  async forgotPassword(email) {
    const user = await this.userRepo.findByEmail(email);
    if (!user || user.banned) {
      throw new NotFoundError('No active account found with that email');
    }
    const result = await this.createAndSendEmailToken(user, 'reset_password', 30);
    if (!result?.sent) {
      throw new ValidationError('Unable to send reset email right now. Please try again later.');
    }
  }

  async resendVerification(email) {
    const user = await this.userRepo.findByEmail(email);
    if (!user || user.banned || user.emailVerified) return;
    await this.createAndSendEmailToken(user, 'verify_email', 24 * 60);
  }

  async verifyEmail(rawToken) {
    const tokenHash = sha256(rawToken);
    const stored = await EmailToken.findOne({
      tokenHash,
      type: 'verify_email',
      usedAt: null,
      expiresAt: { $gt: new Date() },
    });
    if (!stored) {
      throw new ValidationError('Verification link is invalid or expired');
    }

    stored.usedAt = new Date();
    await stored.save();
    await this.userRepo.updateById(stored.userId, { $set: { emailVerified: true } });
  }

  async resetPassword({ token, password }) {
    const tokenHash = sha256(token);
    const stored = await EmailToken.findOne({
      tokenHash,
      type: 'reset_password',
      usedAt: null,
      expiresAt: { $gt: new Date() },
    });
    if (!stored) {
      throw new ValidationError('Password reset link is invalid or expired');
    }

    const passwordHash = await argon2.hash(password, { type: argon2.argon2id });
    stored.usedAt = new Date();
    await stored.save();

    await this.userRepo.updateById(stored.userId, { $set: { passwordHash } });
    await RefreshToken.updateMany({ userId: stored.userId }, { $set: { revoked: true } });
  }

  async login({ username, email, password }, userAgent = '') {
    const identifier = username || email;
    const user = await this.userRepo.findByIdentifierWithPassword(identifier);
    if (!user) {
      throw new AuthError('Invalid username or password');
    }

    if (user.banned) {
      throw new ForbiddenError('Account is suspended');
    }

    const isValid = await argon2.verify(user.passwordHash, password);
    if (!isValid) {
      throw new AuthError('Invalid username or password');
    }

    const tokens = await this.issueTokenPair(user, userAgent);
    return { user: this.sanitizeUser(user), ...tokens };
  }

  async refresh(rawRefreshToken, userAgent = '') {
    if (!rawRefreshToken) {
      throw new AuthError('Refresh token missing');
    }

    const tokenHash = sha256(rawRefreshToken);
    const stored = await RefreshToken.findOne({ tokenHash });

    if (!stored) {
      throw new AuthError('Invalid refresh token');
    }

    if (stored.revoked) {
      await RefreshToken.updateMany({ familyId: stored.familyId }, { $set: { revoked: true } });
      throw new AuthError('Refresh token reuse detected; session revoked');
    }

    if (stored.expiresAt <= new Date()) {
      throw new AuthError('Refresh token expired');
    }

    const user = await this.userRepo.findById(stored.userId);
    if (!user || user.banned) {
      throw new AuthError('Account unavailable');
    }

    stored.revoked = true;
    await stored.save();

    const tokens = await this.issueTokenPair(user, userAgent, stored.familyId);
    return { user: this.sanitizeUser(user), ...tokens };
  }

  async logout(rawRefreshToken) {
    if (!rawRefreshToken) return;
    const tokenHash = sha256(rawRefreshToken);
    await RefreshToken.updateOne({ tokenHash }, { $set: { revoked: true } });
  }

  async issueTokenPair(user, userAgent = '', familyId = crypto.randomUUID()) {
    const accessToken = jwt.sign(
      {
        publicId: user.publicId,
        username: user.username,
        role: user.role,
      },
      env.JWT_ACCESS_SECRET,
      {
        algorithm: 'HS256',
        subject: String(user._id),
        issuer: env.JWT_ISSUER,
        audience: env.JWT_AUDIENCE,
        expiresIn: env.JWT_ACCESS_EXPIRES_IN,
      }
    );

    const refreshToken = generateRandomToken();
    const expiresAt = new Date(Date.now() + env.REFRESH_TOKEN_TTL_DAYS * 24 * 60 * 60 * 1000);

    await RefreshToken.create({
      userId: user._id,
      tokenHash: sha256(refreshToken),
      familyId,
      userAgent: String(userAgent).slice(0, 200),
      expiresAt,
    });

    return { accessToken, refreshToken };
  }

  sanitizeUser(user) {
    return {
      id: String(user._id),
      publicId: user.publicId,
      email: user.email,
      username: user.username,
      avatar: user.avatar,
      color: user.color,
      bio: user.bio || '',
      emailVerified: Boolean(user.emailVerified),
      role: user.role,
      banned: Boolean(user.banned),
      stats: user.stats,
    };
  }

  getAuthCookiePath() {
    return `${env.API_BASE_PATH}${API_ROUTES.AUTH_BASE}`;
  }
}
