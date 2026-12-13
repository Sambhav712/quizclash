import mongoose from 'mongoose';
import { User } from '../models/user.model.js';
import { Room } from '../models/room.model.js';
import { Submission } from '../models/submission.model.js';
import { RoomInvite } from '../models/roomInvite.model.js';
import { buildPairKey, Friendship } from '../models/friendship.model.js';
import { computePlayerProgress } from '../utils/badges.js';
import { ConflictError, ForbiddenError, NotFoundError, ValidationError } from '../utils/AppError.js';

function formatPublicUser(user) {
  const wins = user.stats?.wins ?? 0;
  const played = user.stats?.played ?? 0;
  const correct = user.stats?.correct ?? 0;
  const wrong = user.stats?.wrong ?? 0;
  const total = correct + wrong;
  const accuracy = total > 0 ? Math.round((correct / total) * 100) : 0;

  return {
    id: String(user._id),
    username: user.username,
    color: user.color || '',
    bio: user.bio || '',
    stats: { wins, played, correct, wrong, accuracy },
  };
}

function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export class SocialService {
  async searchUsers(myUserId, query) {
    const q = String(query || '').trim();
    if (!q) return [];

    const regex = new RegExp(escapeRegex(q), 'i');
    const users = await User.find({
      _id: { $ne: myUserId },
      banned: { $ne: true },
      username: regex,
    })
      .select('username color bio stats')
      .limit(20)
      .lean();

    if (users.length === 0) return [];

    const userIds = users.map((u) => u._id);
    const relations = await Friendship.find({
      $or: [
        { requester: myUserId, recipient: { $in: userIds } },
        { recipient: myUserId, requester: { $in: userIds } },
      ],
    }).lean();

    const relByOther = new Map();
    for (const rel of relations) {
      const otherId =
        String(rel.requester) === String(myUserId) ? String(rel.recipient) : String(rel.requester);
      relByOther.set(otherId, rel);
    }

    return users.map((user) => {
      const uid = String(user._id);
      const rel = relByOther.get(uid);
      let relation = 'none';
      if (rel) {
        if (rel.status === 'accepted') relation = 'friends';
        else if (String(rel.requester) === String(myUserId)) relation = 'pending_sent';
        else relation = 'pending_received';
      }
      return {
        ...formatPublicUser(user),
        relation,
        friendshipId: rel ? String(rel._id) : null,
      };
    });
  }

  async getFriendsOverview(myUserId) {
    const rows = await Friendship.find({
      $or: [{ requester: myUserId }, { recipient: myUserId }],
    })
      .populate('requester', 'username color bio stats banned')
      .populate('recipient', 'username color bio stats banned')
      .sort({ updatedAt: -1 })
      .lean();

    const friends = [];
    const incomingRequests = [];
    const outgoingRequests = [];

    for (const row of rows) {
      if (!row.requester || !row.recipient) continue;
      const isRequester = String(row.requester._id) === String(myUserId);
      const other = isRequester ? row.recipient : row.requester;
      if (other.banned) continue;

      if (row.status === 'accepted') {
        friends.push({
          friendshipId: String(row._id),
          since: row.updatedAt,
          ...formatPublicUser(other),
        });
      } else if (row.status === 'pending') {
        const entry = {
          friendshipId: String(row._id),
          createdAt: row.createdAt,
          user: formatPublicUser(other),
        };
        if (isRequester) outgoingRequests.push(entry);
        else incomingRequests.push(entry);
      }
    }

    return { friends, incomingRequests, outgoingRequests };
  }

  async sendFriendRequest(myUserId, targetUserId) {
    if (!mongoose.isValidObjectId(targetUserId)) {
      throw new ValidationError('Invalid user id');
    }
    if (String(myUserId) === String(targetUserId)) {
      throw new ValidationError('You cannot send a friend request to yourself');
    }

    const target = await User.findById(targetUserId).select('username banned').lean();
    if (!target || target.banned) {
      throw new NotFoundError('User not found');
    }

    const pairKey = buildPairKey(myUserId, targetUserId);
    const existing = await Friendship.findOne({ pairKey });

    if (existing) {
      if (existing.status === 'accepted') {
        throw new ConflictError('You are already friends');
      }
      if (String(existing.requester) === String(targetUserId)) {
        existing.status = 'accepted';
        await existing.save();
        return { status: 'accepted', friendshipId: String(existing._id) };
      }
      throw new ConflictError('Friend request already sent');
    }

    const created = await Friendship.create({
      requester: myUserId,
      recipient: targetUserId,
      pairKey,
      status: 'pending',
    });

    return { status: 'pending', friendshipId: String(created._id) };
  }

  async acceptFriendRequest(myUserId, friendshipId) {
    if (!mongoose.isValidObjectId(friendshipId)) {
      throw new ValidationError('Invalid request id');
    }
    const rel = await Friendship.findById(friendshipId);
    if (!rel || rel.status !== 'pending') {
      throw new NotFoundError('Friend request not found');
    }
    if (String(rel.recipient) !== String(myUserId)) {
      throw new ForbiddenError('Only the recipient can accept this request');
    }

    rel.status = 'accepted';
    await rel.save();
    return { status: 'accepted', friendshipId: String(rel._id) };
  }

  async rejectOrCancelRequest(myUserId, friendshipId) {
    if (!mongoose.isValidObjectId(friendshipId)) {
      throw new ValidationError('Invalid request id');
    }
    const rel = await Friendship.findById(friendshipId);
    if (!rel || rel.status !== 'pending') {
      throw new NotFoundError('Friend request not found');
    }
    const isParty =
      String(rel.requester) === String(myUserId) || String(rel.recipient) === String(myUserId);
    if (!isParty) {
      throw new ForbiddenError('Not authorized to modify this request');
    }

    await Friendship.deleteOne({ _id: rel._id });
    return { removed: true };
  }

  async removeFriend(myUserId, friendUserId) {
    if (!mongoose.isValidObjectId(friendUserId)) {
      throw new ValidationError('Invalid user id');
    }
    const pairKey = buildPairKey(myUserId, friendUserId);
    const res = await Friendship.deleteOne({ pairKey, status: 'accepted' });
    if (res.deletedCount === 0) {
      throw new NotFoundError('Friendship not found');
    }
    return { removed: true };
  }

  async getFriendsLeaderboard(myUserId, { period = 'global', topic = '' } = {}) {
    const accepted = await Friendship.find({
      status: 'accepted',
      $or: [{ requester: myUserId }, { recipient: myUserId }],
    }).lean();

    const circleIdSet = new Set([String(myUserId)]);
    for (const rel of accepted) {
      circleIdSet.add(String(rel.requester));
      circleIdSet.add(String(rel.recipient));
    }

    const circleObjectIds = [...circleIdSet].map((id) => new mongoose.Types.ObjectId(id));
    const circleUsers = await User.find({
      _id: { $in: circleObjectIds },
      banned: { $ne: true },
    })
      .select('username color bio stats')
      .lean();

    if (period !== 'weekly' && !topic) {
      const ranked = circleUsers
        .map((u) => {
          const formatted = formatPublicUser(u);
          return {
            ...formatted,
            isMe: formatted.id === String(myUserId),
            wins: formatted.stats.wins,
            played: formatted.stats.played,
            correct: formatted.stats.correct,
            accuracy: formatted.stats.accuracy,
          };
        })
        .sort((a, b) => {
          if (b.wins !== a.wins) return b.wins - a.wins;
          if (b.correct !== a.correct) return b.correct - a.correct;
          return b.accuracy - a.accuracy;
        })
        .map((entry, idx) => ({ ...entry, rank: idx + 1 }));

      return {
        friendCount: Math.max(0, circleUsers.length - 1),
        entries: ranked,
      };
    }

    const since = period === 'weekly' ? new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) : null;
    const matchStage = {
      userId: { $in: circleObjectIds },
      ...(since ? { createdAt: { $gte: since } } : {}),
    };

    const pipeline = [
      { $match: matchStage },
      {
        $lookup: {
          from: 'questions',
          localField: 'questionId',
          foreignField: '_id',
          as: 'question',
        },
      },
      { $unwind: '$question' },
      ...(topic ? [{ $match: { 'question.topic': topic } }] : []),
      {
        $group: {
          _id: '$userId',
          correct: { $sum: { $cond: ['$isCorrect', 1, 0] } },
          answered: { $sum: 1 },
          points: { $sum: '$pointsDelta' },
        },
      },
    ];

    const aggRows = await Submission.aggregate(pipeline);
    const aggMap = new Map(aggRows.map((row) => [String(row._id), row]));

    const ranked = circleUsers
      .map((u) => {
        const uid = String(u._id);
        const agg = aggMap.get(uid);
        const correct = agg?.correct ?? 0;
        const answered = agg?.answered ?? 0;
        const accuracy = answered > 0 ? Math.round((correct / answered) * 100) : 0;
        return {
          ...formatPublicUser(u),
          isMe: uid === String(myUserId),
          wins: agg?.points ?? 0,
          played: answered,
          correct,
          accuracy,
        };
      })
      .sort((a, b) => {
        if (b.correct !== a.correct) return b.correct - a.correct;
        if (b.wins !== a.wins) return b.wins - a.wins;
        return b.accuracy - a.accuracy;
      })
      .map((entry, idx) => ({ ...entry, rank: idx + 1 }));

    return {
      friendCount: Math.max(0, circleUsers.length - 1),
      entries: ranked,
    };
  }

  async sendRoomInvite(myUserId, { targetUserId, roomId }) {
    if (!mongoose.isValidObjectId(targetUserId) || !mongoose.isValidObjectId(roomId)) {
      throw new ValidationError('Invalid user or room id');
    }
    if (String(myUserId) === String(targetUserId)) {
      throw new ValidationError('You cannot invite yourself');
    }

    const pairKey = buildPairKey(myUserId, targetUserId);
    const friendship = await Friendship.findOne({ pairKey, status: 'accepted' }).lean();
    if (!friendship) {
      throw new ForbiddenError('You can only invite accepted friends');
    }

    const room = await Room.findById(roomId).lean();
    if (!room || room.status === 'finished') {
      throw new NotFoundError('Active room not found');
    }

    const existing = await RoomInvite.findOne({
      roomId,
      recipientId: targetUserId,
      status: 'pending',
    });
    if (existing) {
      return { inviteId: String(existing._id), status: 'pending' };
    }

    const created = await RoomInvite.create({
      roomId,
      senderId: myUserId,
      recipientId: targetUserId,
      status: 'pending',
    });
    return { inviteId: String(created._id), status: 'pending' };
  }

  async listRoomInvites(myUserId) {
    const invites = await RoomInvite.find({
      recipientId: myUserId,
      status: 'pending',
      expiresAt: { $gt: new Date() },
    })
      .populate('senderId', 'username color')
      .populate('roomId', 'code topic difficulty totalQuestions status')
      .sort({ createdAt: -1 })
      .lean();

    return invites
      .filter((inv) => inv.roomId && inv.roomId.status !== 'finished' && inv.senderId)
      .map((inv) => ({
        id: String(inv._id),
        createdAt: inv.createdAt,
        sender: {
          id: String(inv.senderId._id),
          username: inv.senderId.username,
          color: inv.senderId.color || '',
        },
        room: {
          id: String(inv.roomId._id),
          code: inv.roomId.code,
          topic: inv.roomId.topic,
          difficulty: inv.roomId.difficulty,
          totalQuestions: inv.roomId.totalQuestions,
          status: inv.roomId.status,
        },
      }));
  }

  async respondRoomInvite(myUserId, inviteId, action, roomService = null) {
    if (!mongoose.isValidObjectId(inviteId)) {
      throw new ValidationError('Invalid invite id');
    }
    const invite = await RoomInvite.findById(inviteId);
    if (!invite || invite.status !== 'pending') {
      throw new NotFoundError('Room invite not found');
    }
    if (String(invite.recipientId) !== String(myUserId)) {
      throw new ForbiddenError('Not authorized for this invite');
    }

    if (action === 'decline') {
      invite.status = 'declined';
      await invite.save();
      return { status: 'declined' };
    }

    const room = await Room.findById(invite.roomId).lean();
    if (!room || room.status === 'finished') {
      throw new NotFoundError('Room is no longer active');
    }

    if (roomService) {
      await roomService.joinByCode(myUserId, room.code);
    }

    invite.status = 'accepted';
    await invite.save();
    return {
      status: 'accepted',
      roomId: String(room._id),
      roomStatus: room.status,
    };
  }

  async getPublicProfile(myUserId, username) {
    const cleanUsername = String(username || '').trim();
    if (!cleanUsername) throw new ValidationError('Username is required');

    const user = await User.findOne({ username: cleanUsername, banned: { $ne: true } })
      .select('username color bio stats createdAt')
      .lean();
    if (!user) throw new NotFoundError('Player not found');

    const uid = String(user._id);
    const isSelf = uid === String(myUserId);
    let relation = isSelf ? 'self' : 'none';
    let friendshipId = null;

    if (!isSelf) {
      const pairKey = buildPairKey(myUserId, uid);
      const rel = await Friendship.findOne({ pairKey }).lean();
      if (rel) {
        friendshipId = String(rel._id);
        if (rel.status === 'accepted') relation = 'friends';
        else if (String(rel.requester) === String(myUserId)) relation = 'pending_sent';
        else relation = 'pending_received';
      }
    }

    const progress = computePlayerProgress(user.stats);
    return {
      id: uid,
      username: user.username,
      color: user.color || '',
      bio: user.bio || '',
      joinedAt: user.createdAt,
      stats: {
        wins: user.stats?.wins ?? 0,
        played: user.stats?.played ?? 0,
        correct: user.stats?.correct ?? 0,
        wrong: user.stats?.wrong ?? 0,
        accuracy: progress.accuracy,
      },
      xp: progress.xp,
      level: progress.level,
      levelProgress: progress.levelProgress,
      badges: progress.badges,
      unlockedCount: progress.unlockedCount,
      relation,
      friendshipId,
    };
  }
}

