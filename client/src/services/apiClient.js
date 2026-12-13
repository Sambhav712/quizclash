import { getStoredRefreshToken, useAuthStore } from '../store/authStore.js';

const API_BASE = (import.meta.env.VITE_API_BASE_URL || '/api/v1').replace(/\/+$/, '');

let refreshPromise = null;

async function refreshAccessToken() {
  if (!refreshPromise) {
    const refreshToken = getStoredRefreshToken();
    refreshPromise = fetch(`${API_BASE}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(refreshToken ? { refreshToken } : {}),
      credentials: 'include',
    })
      .then(async (res) => {
        if (!res.ok) throw new Error('Refresh failed');
        const json = await res.json();
        useAuthStore
          .getState()
          .setSession(json.data.user, json.data.accessToken, json.data.refreshToken);
        return json.data.accessToken;
      })
      .catch((err) => {
        useAuthStore.getState().clearSession();
        throw err;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
}

export async function apiRequest(path, options = {}, retryOnAuth = true) {
  const token = useAuthStore.getState().accessToken;
  const isFormData = typeof FormData !== 'undefined' && options.body instanceof FormData;
  const headers = {
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  let res;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers,
      credentials: 'include',
    });
  } catch {
    throw new Error('Unable to reach the server. Please check your connection or try again.');
  }

  if (res.status === 401 && retryOnAuth && !path.startsWith('/auth/')) {
    try {
      await refreshAccessToken();
      return apiRequest(path, options, false);
    } catch {
      throw new Error('Session expired');
    }
  }

  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    const message = json?.error?.message || `Request failed (${res.status})`;
    throw new Error(message);
  }

  return json.data;
}
