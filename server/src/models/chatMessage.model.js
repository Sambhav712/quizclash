import mongoose from 'mongoose';
import { CHAT_KINDS, COLLECTION_NAMES } from '../constants/game.constants.js';

const chatMessageSchema = new mongoose.Schema(
  {
    roomId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Room',
      required: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    body: {
      type: String,
      default: '',
    },
    ciphertext: {
      type: String,
      default: '',
    },
    iv: {
      type: String,
      default: '',
    },
    keyVersion: {
      type: Number,
      default: 0,
    },
    kind: {
      type: String,
      enum: Object.values(CHAT_KINDS),
      default: CHAT_KINDS.CHAT,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    collection: COLLECTION_NAMES.CHAT_MESSAGES,
    timestamps: false,
  }
);

chatMessageSchema.index({ roomId: 1, createdAt: 1 });
chatMessageSchema.index({ createdAt: 1 }, { expireAfterSeconds: 2592000 });

export const ChatMessage = mongoose.model('ChatMessage', chatMessageSchema);
