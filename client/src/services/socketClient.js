import { io } from 'socket.io-client';
import { useAuthStore } from '../store/authStore.js';

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL;

let socketInstance = null;

export function getSocket() {
  const token = useAuthStore.getState().accessToken;
  if (!socketInstance && token) {
    socketInstance = io(SOCKET_URL, {
      auth: { token },
      reconnection: true,
      reconnectionAttempts: 10,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 10000,
    });
  }
  return socketInstance;
}

export function disconnectSocket() {
  if (socketInstance) {
    socketInstance.disconnect();
    socketInstance = null;
  }
}
