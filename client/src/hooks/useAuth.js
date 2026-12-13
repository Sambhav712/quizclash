import { useEffect } from 'react';
import { useAuthStore } from '../store/authStore.js';
import { authApi } from '../services/authApi.js';
import { disconnectSocket } from '../services/socketClient.js';

export function useAuthBootstrap() {
  const setSession = useAuthStore((s) => s.setSession);
  const setBootstrapped = useAuthStore((s) => s.setBootstrapped);

  useEffect(() => {
    let active = true;
    authApi
      .refresh()
      .then((data) => {
        if (active && data?.user && data?.accessToken) {
          setSession(data.user, data.accessToken, data.refreshToken);
        }
      })
      .catch(() => {
        if (active) setBootstrapped();
      });
    return () => {
      active = false;
    };
  }, [setSession, setBootstrapped]);
}

export function useAuth() {
  const user = useAuthStore((s) => s.user);
  const isBootstrapping = useAuthStore((s) => s.isBootstrapping);
  const clearSession = useAuthStore((s) => s.clearSession);

  async function logout() {
    try {
      await authApi.logout();
    } finally {
      disconnectSocket();
      clearSession();
    }
  }

  return { user, isBootstrapping, logout };
}

