import { create } from 'zustand';

// Access token lives strictly in memory (never localStorage) for XSS safety
export const useAuthStore = create((set) => ({
  user: null,
  accessToken: null,
  isBootstrapping: true,

  setSession: (user, accessToken) =>
    set({ user, accessToken, isBootstrapping: false }),

  setUser: (user) => set({ user }),

  clearSession: () =>
    set({ user: null, accessToken: null, isBootstrapping: false }),

  setBootstrapped: () => set({ isBootstrapping: false }),
}));

