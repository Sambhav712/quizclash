import { apiRequest } from './apiClient.js';

export const roomApi = {
  create: (payload) =>
    apiRequest('/rooms', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  join: (code) =>
    apiRequest('/rooms/join', {
      method: 'POST',
      body: JSON.stringify({ code }),
    }),

  getState: (roomId) => apiRequest(`/rooms/${roomId}/state`),

  updateSettings: (roomId, payload) =>
    apiRequest(`/rooms/${roomId}/settings`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  start: (roomId) =>
    apiRequest(`/rooms/${roomId}/start`, {
      method: 'POST',
    }),

  kick: (roomId, userId) =>
    apiRequest(`/rooms/${roomId}/kick/${userId}`, {
      method: 'POST',
    }),

  getReport: (roomId) => apiRequest(`/rooms/${roomId}/report`),

  emailReport: (roomId) =>
    apiRequest(`/rooms/${roomId}/report/email`, {
      method: 'POST',
    }),
};

