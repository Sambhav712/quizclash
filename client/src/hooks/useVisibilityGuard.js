import { useEffect, useRef } from 'react';
import { getSocket } from '../services/socketClient.js';
import { SOCKET_EVENTS } from '../constants/socket.constants.js';

export function useVisibilityGuard({ roomId, enabled }) {
  const graceTimerRef = useRef(null);

  useEffect(() => {
    if (!enabled || !roomId) return undefined;

    const reportHidden = () => {
      if (graceTimerRef.current) clearTimeout(graceTimerRef.current);
      graceTimerRef.current = setTimeout(() => {
        const socket = getSocket();
        if (socket && document.hidden) {
          socket.emit(SOCKET_EVENTS.PRESENCE_VISIBILITY, { roomId, hidden: true });
        }
      }, 2000);
    };

    const handleVisibility = () => {
      if (document.hidden) {
        reportHidden();
      } else if (graceTimerRef.current) {
        clearTimeout(graceTimerRef.current);
        graceTimerRef.current = null;
      }
    };

    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
      if (graceTimerRef.current) clearTimeout(graceTimerRef.current);
    };
  }, [roomId, enabled]);
}
