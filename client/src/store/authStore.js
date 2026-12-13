import { create } from 'zustand';

const REFRESH_STORAGE_KEY = 'qc_refresh_token';

export function getStoredRefreshToken() {
  try {
    return window.localStorage.getItem(REFRESH_STORAGE_KEY) || '';
  } catch {
    return '';
  }
}

export const useAuthStore = create((set) => ({
  user: null,
  accessToken: null,
  isBootstrapping: true,

  setSession: (user, accessToken, refreshToken = null) => {
    if (refreshToken) {
      try {
        window.localStorage.setItem(REFRESH_STORAGE_KEY, refreshToken);
      } catch {
        // Ignore storage errors
      }
    }
    set({ user, accessToken, isBootstrapping: false });
  },

  setUser: (user) => set({ user }),

  clearSession: () => {
    try {
      window.localStorage.removeItem(REFRESH_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
    set({ user: null, accessToken: null, isBootstrapping: false });
  },

  setBootstrapped: () => set({ isBootstrapping: false }),
}));
