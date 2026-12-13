import crypto from 'node:crypto';
import mongoose from 'mongoose';
import { COLLECTION_NAMES, ROLES } from '../constants/game.constants.js';

const userSchema = new mongoose.Schema(
  {
    publicId: {
      type: String,
      default: () => crypto.randomUUID(),
      unique: true,
      index: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    passwordHash: {
      type: String,
      required: true,
      select: false,
    },
    username: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      minlength: 3,
      maxlength: 24,
    },
    avatar: {
      type: String,
      default: '',
    },
    color: {
      type: String,
      default: '',
    },
    bio: {
      type: String,
      default: '',
      maxlength: 160,
      trim: true,
    },
    provider: {
      type: String,
      enum: ['local', 'google'],
      default: 'local',
    },
    emailVerified: {
      type: Boolean,
      default: false,
    },
    role: {
      type: String,
      enum: Object.values(ROLES),
      default: ROLES.USER,
    },
    banned: {
      type: Boolean,
      default: false,
    },
    banReason: {
      type: String,
      default: '',
    },
    bannedAt: {
      type: Date,
      default: null,
    },
    stats: {
      wins: { type: Number, default: 0 },
      played: { type: Number, default: 0 },
      correct: { type: Number, default: 0 },
      wrong: { type: Number, default: 0 },
    },
  },
  {
    collection: COLLECTION_NAMES.USERS,
    timestamps: { createdAt: true, updatedAt: true },
  }
);

export const User = mongoose.model('User', userSchema);
