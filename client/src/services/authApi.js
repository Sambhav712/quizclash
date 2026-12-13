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

  forgotPassword: (email) =>
    apiRequest('/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ email }),
    }),

  resetPassword: (payload) =>
    apiRequest('/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  verifyEmail: (token) =>
    apiRequest('/auth/verify-email', {
      method: 'POST',
      body: JSON.stringify({ token }),
    }),

  resendVerification: (email) =>
    apiRequest('/auth/resend-verification', {
      method: 'POST',
      body: JSON.stringify({ email }),
    }),

  suggestUsernames: (email) =>
    apiRequest('/auth/suggest-usernames', {
      method: 'POST',
      body: JSON.stringify({ email }),
    }),

  me: () => apiRequest('/me'),

  updateMe: (payload) =>
    apiRequest('/me', {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
};

