import './Avatar.css';

export function Avatar({ name = '?', color, size = 'md', speaking = false, className = '' }) {
  const initials = String(name)
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0] || '')
    .join('')
    .toUpperCase() || '?';

  const classes = [
    'qc-avatar',
    `qc-avatar--${size}`,
    speaking ? 'qc-avatar--speaking' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <span
      className={classes}
      style={{ '--player-color': color || 'var(--color-primary)' }}
      aria-label={name}
      title={name}
    >
      {initials}
    </span>
  );
}

export function AvatarGroup({ items = [], max = 4 }) {
  const visible = items.slice(0, max);
  const overflow = items.length - visible.length;
  return (
    <div className="qc-avatar-group">
      {visible.map((item, idx) => (
        <Avatar
          key={item.id || item.username || idx}
          name={item.username || item.name}
          color={item.color}
          size="sm"
        />
      ))}
      {overflow > 0 ? <span className="qc-avatar-group__more">+{overflow}</span> : null}
    </div>
  );
}

