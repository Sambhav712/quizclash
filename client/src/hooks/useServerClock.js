import { useEffect, useRef, useState } from 'react';

export function useServerClock(deadlineAt, serverNow) {
  const offsetRef = useRef(0);
  const [remainingMs, setRemainingMs] = useState(0);
  const [totalMs, setTotalMs] = useState(30000);

  useEffect(() => {
    if (serverNow) {
      offsetRef.current = serverNow - Date.now();
    }
  }, [serverNow]);

  useEffect(() => {
    if (!deadlineAt) {
      setRemainingMs(0);
      return undefined;
    }

    const deadlineMs = new Date(deadlineAt).getTime();
    const initialRemaining = Math.max(0, deadlineMs - (Date.now() + offsetRef.current));
    setTotalMs(Math.max(1000, initialRemaining));
    setRemainingMs(initialRemaining);

    const interval = setInterval(() => {
      const nowServer = Date.now() + offsetRef.current;
      const left = Math.max(0, deadlineMs - nowServer);
      setRemainingMs(left);
      if (left === 0) clearInterval(interval);
    }, 100);

    return () => clearInterval(interval);
  }, [deadlineAt]);

  const progressPct = totalMs > 0 ? Math.max(0, Math.min(100, (remainingMs / totalMs) * 100)) : 0;

  return { remainingMs, progressPct };
}

