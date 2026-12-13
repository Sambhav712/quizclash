import { asyncHandler } from '../utils/asyncHandler.js';

export function createWrongQuestionController(wrongQuestionService) {
  return {
    list: asyncHandler(async (req, res) => {
      const items = await wrongQuestionService.listForUser(req.user.id, req.query.status);
      res.json({ data: items });
    }),

    getOne: asyncHandler(async (req, res) => {
      const item = await wrongQuestionService.getOwned(req.params.id, req.user.id);
      res.json({ data: item });
    }),

    markMastered: asyncHandler(async (req, res) => {
      const updated = await wrongQuestionService.markMastered(req.params.id, req.user.id);
      res.json({ data: updated });
    }),

    generateVariation: asyncHandler(async (req, res) => {
      const mode = ['same', 'easier', 'harder'].includes(req.body?.difficultyMode)
        ? req.body.difficultyMode
        : 'same';
      const variation = await wrongQuestionService.generateVariation(
        req.params.id,
        req.user.id,
        mode
      );
      res.json({ data: variation });
    }),
  };
}

