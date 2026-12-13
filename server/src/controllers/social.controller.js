import { asyncHandler } from '../utils/asyncHandler.js';

export function createSocialController(socialService) {
  return {
    searchUsers: asyncHandler(async (req, res) => {
      const users = await socialService.searchUsers(req.user.id, req.query.q || '');
      res.json({ data: users });
    }),

    getFriends: asyncHandler(async (req, res) => {
      const overview = await socialService.getFriendsOverview(req.user.id);
      res.json({ data: overview });
    }),

    sendRequest: asyncHandler(async (req, res) => {
      const result = await socialService.sendFriendRequest(req.user.id, req.body.targetUserId);
      res.status(201).json({ data: result });
    }),

    acceptRequest: asyncHandler(async (req, res) => {
      const result = await socialService.acceptFriendRequest(req.user.id, req.params.id);
      res.json({ data: result });
    }),

    rejectRequest: asyncHandler(async (req, res) => {
      const result = await socialService.rejectOrCancelRequest(req.user.id, req.params.id);
      res.json({ data: result });
    }),

    removeFriend: asyncHandler(async (req, res) => {
      const result = await socialService.removeFriend(req.user.id, req.params.userId);
      res.json({ data: result });
    }),

    getLeaderboard: asyncHandler(async (req, res) => {
      const data = await socialService.getFriendsLeaderboard(req.user.id, {
        period: req.query.period === 'weekly' ? 'weekly' : 'global',
        topic: String(req.query.topic || '').trim(),
      });
      res.json({ data });
    }),
  };
}

