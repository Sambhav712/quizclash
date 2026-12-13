import './PlayerAvatar.css';

export function PlayerAvatar({ username, color }) {
  const initial = (username || '?').slice(0, 1).toUpperCase();
  return (
    <span
      className="player-avatar"
      style={{ '--player-color': color || 'var(--color-primary)' }}
      aria-hidden="true"
    >
      {initial}
    </span>
  );
}

