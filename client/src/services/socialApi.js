import { apiRequest } from './apiClient.js';

export const socialApi = {
  searchUsers: (query) =>
    apiRequest(`/social/search?q=${encodeURIComponent(query || '')}`),

  getFriends: () => apiRequest('/social/friends'),

  sendRequest: (targetUserId) =>
    apiRequest('/social/requests', {
      method: 'POST',
      body: JSON.stringify({ targetUserId }),
    }),

  acceptRequest: (friendshipId) =>
    apiRequest(`/social/requests/${friendshipId}/accept`, {
      method: 'POST',
    }),

  rejectRequest: (friendshipId) =>
    apiRequest(`/social/requests/${friendshipId}/reject`, {
      method: 'POST',
    }),

  removeFriend: (userId) =>
    apiRequest(`/social/friends/${userId}`, {
      method: 'DELETE',
    }),

  getLeaderboard: ({ period = 'global', topic = '' } = {}) => {
    const params = new URLSearchParams({ period });
    if (topic) params.set('topic', topic);
    return apiRequest(`/social/leaderboard?${params.toString()}`);
  },

  getRoomInvites: () => apiRequest('/social/room-invites'),

  sendRoomInvite: ({ targetUserId, roomId }) =>
    apiRequest('/social/room-invites', {
      method: 'POST',
      body: JSON.stringify({ targetUserId, roomId }),
    }),

  acceptRoomInvite: (inviteId) =>
    apiRequest(`/social/room-invites/${inviteId}/accept`, {
      method: 'POST',
    }),

  declineRoomInvite: (inviteId) =>
    apiRequest(`/social/room-invites/${inviteId}/decline`, {
      method: 'POST',
    }),

  getPublicProfile: (username) =>
    apiRequest(`/social/users/${encodeURIComponent(username)}`),
};

