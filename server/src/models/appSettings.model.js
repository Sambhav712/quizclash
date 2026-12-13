import mongoose from 'mongoose';
import { COLLECTION_NAMES, TAB_SWITCH_POLICIES } from '../constants/game.constants.js';

const difficultyConfigSchema = new mongoose.Schema(
  {
    key: { type: String, required: true },
    label: { type: String, required: true },
    points: { type: Number, required: true, min: 1 },
    timeLimitSec: { type: Number, required: true, min: 5 },
  },
  { _id: false }
);

const appSettingsSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      required: true,
      unique: true,
      default: 'global',
    },
    difficulties: {
      type: [difficultyConfigSchema],
      default: [],
    },
    scoring: {
      wrongPenalty: { type: Number, default: -1 },
      wrongCooldownMs: { type: Number, default: 3000 },
      speedBonusMaxRatio: { type: Number, default: 0.5 },
      streakThreshold: { type: Number, default: 3 },
      streakBonusPoints: { type: Number, default: 1 },
    },
    game: {
      maxPlayersPerRoom: { type: Number, default: 20 },
      defaultQuestionCount: { type: Number, default: 5 },
      questionCountOptions: { type: [Number], default: [3, 5, 10] },
      roundAdvanceDelayMs: { type: Number, default: 5000 },
      hostDisconnectGraceMs: { type: Number, default: 30000 },
      tabSwitchPolicy: {
        type: String,
        enum: Object.values(TAB_SWITCH_POLICIES),
        default: TAB_SWITCH_POLICIES.WARNING_THEN_OUT,
      },
      tabSwitchMaxWarnings: { type: Number, default: 1 },
      chatMaxLength: { type: Number, default: 300 },
    },
    playerColors: {
      type: [String],
      default: [],
    },
    badges: {
      type: [String],
      default: [],
    },
    announcementText: {
      type: String,
      default: '',
    },
    featureFlags: {
      chatEnabled: { type: Boolean, default: true },
      videoEnabled: { type: Boolean, default: false },
      pdfModeEnabled: { type: Boolean, default: false },
      soloModeEnabled: { type: Boolean, default: true },
    },
    ai: {
      model: { type: String, default: '' },
      fallbackModel: { type: String, default: '' },
      dailyQuotaCalls: { type: Number, default: 50 },
      timeoutMs: { type: Number, default: 20000 },
      questionPromptTemplate: { type: String, default: '' },
      summaryPromptTemplate: { type: String, default: '' },
    },
  },
  {
    collection: COLLECTION_NAMES.APP_SETTINGS,
    timestamps: true,
  }
);

export const AppSettings = mongoose.model('AppSettings', appSettingsSchema);

