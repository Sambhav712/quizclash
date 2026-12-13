import { apiRequest } from './apiClient.js';
import { getStoredRefreshToken } from '../store/authStore.js';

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

  refresh: () => {
    const refreshToken = getStoredRefreshToken();
    return apiRequest(
      '/auth/refresh',
      {
        method: 'POST',
        body: JSON.stringify(refreshToken ? { refreshToken } : {}),
      },
      false
    );
  },

  logout: () => {
    const refreshToken = getStoredRefreshToken();
    return apiRequest(
      '/auth/logout',
      {
        method: 'POST',
        body: JSON.stringify(refreshToken ? { refreshToken } : {}),
      },
      false
    );
  },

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

  changePassword: (payload) =>
    apiRequest('/me/password', {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  deleteMe: () =>
    apiRequest('/me', {
      method: 'DELETE',
    }),

  getHistory: () => apiRequest('/me/history'),
};

