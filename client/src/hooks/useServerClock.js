import { useEffect, useRef, useState } from 'react';

export function useServerClock(deadlineAt, serverNow, paused = false, totalDurationMs = null) {
  const localDeadlineRef = useRef(0);
  const lastSyncKeyRef = useRef('');
  const [remainingMs, setRemainingMs] = useState(0);
  const [totalMs, setTotalMs] = useState(30000);

  useEffect(() => {
    if (!deadlineAt) {
      localDeadlineRef.current = 0;
      lastSyncKeyRef.current = '';
      setRemainingMs(0);
      return undefined;
    }

    const deadlineMs = new Date(deadlineAt).getTime();
    const serverMs = serverNow
      ? typeof serverNow === 'number'
        ? serverNow
        : new Date(serverNow).getTime()
      : Date.now();
    const syncKey = `${deadlineAt}|${serverMs}`;

    if (lastSyncKeyRef.current !== syncKey) {
      lastSyncKeyRef.current = syncKey;
      const initialLeft = Math.max(0, deadlineMs - (Number.isFinite(serverMs) ? serverMs : Date.now()));
      localDeadlineRef.current = Date.now() + initialLeft;
      const fullDuration =
        Number.isFinite(totalDurationMs) && totalDurationMs > 0
          ? totalDurationMs
          : Math.max(1000, initialLeft);
      setTotalMs(fullDuration);
      setRemainingMs(initialLeft);
    }

    if (paused) {
      setRemainingMs(0);
      return undefined;
    }

    const interval = setInterval(() => {
      const left = Math.max(0, localDeadlineRef.current - Date.now());
      setRemainingMs(left);
      if (left === 0) clearInterval(interval);
    }, 100);

    return () => clearInterval(interval);
  }, [deadlineAt, serverNow, paused, totalDurationMs]);

  const progressPct = totalMs > 0 ? Math.max(0, Math.min(100, (remainingMs / totalMs) * 100)) : 0;

  return { remainingMs, progressPct };
}
