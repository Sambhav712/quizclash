import crypto from 'node:crypto';
import mongoose from 'mongoose';
import { COLLECTION_NAMES, QUESTION_STATUSES } from '../constants/game.constants.js';

const questionSchema = new mongoose.Schema(
  {
    publicId: {
      type: String,
      default: () => crypto.randomUUID(),
      unique: true,
      index: true,
    },
    roomId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Room',
      default: null,
    },
    ownerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    topic: {
      type: String,
      required: true,
      trim: true,
    },
    category: {
      type: String,
      default: '',
    },
    subcategory: {
      type: String,
      default: '',
    },
    tags: {
      type: [String],
      default: [],
    },
    text: {
      type: String,
      required: true,
    },
    options: {
      type: [String],
      required: true,
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length === 4,
        message: 'Question must have exactly 4 options',
      },
    },
    difficulty: {
      type: String,
      required: true,
      trim: true,
    },
    timeLimitSec: {
      type: Number,
      required: true,
      min: 5,
      max: 300,
    },
    orderIndex: {
      type: Number,
      default: 0,
    },
    source: {
      type: String,
      enum: ['ai', 'pdf', 'admin'],
      default: 'ai',
    },
    status: {
      type: String,
      enum: Object.values(QUESTION_STATUSES),
      default: QUESTION_STATUSES.PUBLISHED,
    },
    isBankQuestion: {
      type: Boolean,
      default: false,
      index: true,
    },
    documentId: {
      type: mongoose.Schema.Types.ObjectId,
      default: null,
    },
    hash: {
      type: String,
      required: true,
    },
  },
  {
    collection: COLLECTION_NAMES.QUESTIONS,
    timestamps: { createdAt: true, updatedAt: true },
  }
);

questionSchema.index({ roomId: 1, orderIndex: 1 });
questionSchema.index({ roomId: 1, hash: 1 }, { unique: true });
questionSchema.index({ status: 1, topic: 1, difficulty: 1 });

export const Question = mongoose.model('Question', questionSchema);
