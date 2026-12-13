import { useEffect, useRef, useState } from 'react';

export function useServerClock(deadlineAt, serverNow, paused = false) {
  const offsetRef = useRef(0);
  const [remainingMs, setRemainingMs] = useState(0);
  const [totalMs, setTotalMs] = useState(30000);

  if (serverNow) {
    const serverMs = typeof serverNow === 'number' ? serverNow : new Date(serverNow).getTime();
    if (Number.isFinite(serverMs)) {
      offsetRef.current = serverMs - Date.now();
    }
  }

  useEffect(() => {
    if (!deadlineAt) {
      setRemainingMs(0);
      return undefined;
    }

    const deadlineMs = new Date(deadlineAt).getTime();
    const initialRemaining = Math.max(0, deadlineMs - (Date.now() + offsetRef.current));
    setTotalMs(Math.max(1000, initialRemaining));
    setRemainingMs(initialRemaining);

    if (paused) return undefined;

    const interval = setInterval(() => {
      const nowServer = Date.now() + offsetRef.current;
      const left = Math.max(0, deadlineMs - nowServer);
      setRemainingMs(left);
      if (left === 0) clearInterval(interval);
    }, 100);

    return () => clearInterval(interval);
  }, [deadlineAt, serverNow, paused]);

  const progressPct = totalMs > 0 ? Math.max(0, Math.min(100, (remainingMs / totalMs) * 100)) : 0;

  return { remainingMs, progressPct };
}
