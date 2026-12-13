import { apiRequest } from './apiClient.js';

export const authApi = {
  signup: (payload) =>
    apiRequest('/auth/signup', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  login: (payload) =>
    apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  refresh: () =>
    apiRequest(
      '/auth/refresh',
      { method: 'POST' },
      false
    ),

  logout: () =>
    apiRequest('/auth/logout', { method: 'POST' }, false),

  me: () => apiRequest('/me'),
};

