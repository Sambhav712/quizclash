export function formatSeconds(ms) {
  const secs = Math.max(0, Math.ceil(ms / 1000));
  return `${secs}s`;
}

export function formatMs(ms) {
  if (ms == null) return '-';
  return `${(ms / 1000).toFixed(1)}s`;
}

