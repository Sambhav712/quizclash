import { asyncHandler } from '../utils/asyncHandler.js';

export function createSoloController({ roomService, gameEngine }) {
  return {
    createAndStartSolo: asyncHandler(async (req, res) => {
      const { room } = await roomService.createRoom(req.user.id, {
        ...req.body,
        mode: 'solo',
      });
      await gameEngine.startGame(room._id, req.user.id);
      res.status(201).json({
        data: {
          roomId: String(room._id),
          code: room.code,
        },
      });
    }),
  };
}

