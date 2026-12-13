import { Loader2 } from 'lucide-react';
import './Button.css';

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  fullWidth = false,
  type = 'button',
  className = '',
  iconLeft = null,
  iconRight = null,
  ...rest
}) {
  const classes = [
    'qc-btn',
    `qc-btn--${variant}`,
    `qc-btn--${size}`,
    fullWidth ? 'qc-btn--full' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <button
      type={type}
      className={classes}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...rest}
    >
      {loading ? <Loader2 size={16} className="qc-btn__spinner" aria-hidden="true" /> : iconLeft}
      <span>{children}</span>
      {!loading ? iconRight : null}
    </button>
  );
}

