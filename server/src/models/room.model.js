import crypto from 'node:crypto';
import mongoose from 'mongoose';
import {
  COLLECTION_NAMES,
  ROOM_MODES,
  ROOM_STATUSES,
  TAB_SWITCH_POLICIES,
} from '../constants/game.constants.js';

const roomSchema = new mongoose.Schema(
  {
    publicId: {
      type: String,
      default: () => crypto.randomUUID(),
      unique: true,
      index: true,
    },
    code: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },
    hostId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    mode: {
      type: String,
      enum: Object.values(ROOM_MODES),
      default: ROOM_MODES.RACE,
    },
    topic: {
      type: String,
      required: true,
      trim: true,
    },
    difficulty: {
      type: String,
      required: true,
      trim: true,
    },
    totalQuestions: {
      type: Number,
      required: true,
      min: 1,
    },
    status: {
      type: String,
      enum: Object.values(ROOM_STATUSES),
      default: ROOM_STATUSES.LOBBY,
    },
    currentIndex: {
      type: Number,
      default: 0,
    },
    settings: {
      videoEnabled: { type: Boolean, default: false },
      chatEnabled: { type: Boolean, default: true },
      tabSwitchPolicy: {
        type: String,
        enum: Object.values(TAB_SWITCH_POLICIES),
        default: TAB_SWITCH_POLICIES.WARNING_THEN_OUT,
      },
      maxPlayers: {
        type: Number,
        required: true,
        min: 1,
      },
    },
    startedAt: { type: Date, default: null },
    finishedAt: { type: Date, default: null },
  },
  {
    collection: COLLECTION_NAMES.ROOMS,
    timestamps: true,
  }
);

export const Room = mongoose.model('Room', roomSchema);
