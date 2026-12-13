import mongoose from 'mongoose';
import {
  COLLECTION_NAMES,
  REPORT_STATUSES,
  REPORT_TARGET_TYPES,
} from '../constants/game.constants.js';

const reportSchema = new mongoose.Schema(
  {
    targetType: {
      type: String,
      enum: Object.values(REPORT_TARGET_TYPES),
      required: true,
    },
    targetId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
    },
    reporterId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    reason: {
      type: String,
      required: true,
      trim: true,
      maxlength: 500,
    },
    status: {
      type: String,
      enum: Object.values(REPORT_STATUSES),
      default: REPORT_STATUSES.OPEN,
    },
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    reviewedAt: {
      type: Date,
      default: null,
    },
    resolutionNote: {
      type: String,
      default: '',
    },
  },
  {
    collection: COLLECTION_NAMES.REPORTS,
    timestamps: { createdAt: true, updatedAt: true },
  }
);

reportSchema.index({ status: 1, targetType: 1 });

export const Report = mongoose.model('Report', reportSchema);

