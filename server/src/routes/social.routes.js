import { Router } from 'express';
import { authenticate } from '../middleware/authenticate.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import { rateLimit } from '../middleware/rateLimit.middleware.js';
import { sendFriendRequestSchema } from '../validators/social.schema.js';
import { API_ROUTES } from '../constants/routes.constants.js';

export function createSocialRoutes(socialController) {
  const router = Router();
  const socialLimiter = rateLimit({ keyPrefix: 'social', windowMs: 60_000, max: 60 });

  router.use(authenticate, socialLimiter);

  router.get(API_ROUTES.SOCIAL_SEARCH, socialController.searchUsers);
  router.get(API_ROUTES.SOCIAL_FRIENDS, socialController.getFriends);
  router.post(
    API_ROUTES.SOCIAL_REQUESTS,
    validate(sendFriendRequestSchema),
    socialController.sendRequest
  );
  router.post(API_ROUTES.SOCIAL_REQUEST_ACCEPT, socialController.acceptRequest);
  router.post(API_ROUTES.SOCIAL_REQUEST_REJECT, socialController.rejectRequest);
  router.delete(API_ROUTES.SOCIAL_FRIEND_REMOVE, socialController.removeFriend);
  router.get(API_ROUTES.SOCIAL_LEADERBOARD, socialController.getLeaderboard);

  return router;
}

