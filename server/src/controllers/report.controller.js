import { asyncHandler } from '../utils/asyncHandler.js';
import { Report } from '../models/report.model.js';

export function createReportController() {
  return {
    createReport: asyncHandler(async (req, res) => {
      const report = await Report.create({
        targetType: req.body.targetType,
        targetId: req.body.targetId,
        reporterId: req.user.id,
        reason: req.body.reason,
      });
      res.status(201).json({ data: report });
    }),
  };
}

