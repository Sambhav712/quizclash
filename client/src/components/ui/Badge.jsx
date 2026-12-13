import './Badge.css';

export function Badge({ children, variant = 'neutral', className = '' }) {
  return <span className={`qc-badge qc-badge--${variant} ${className}`.trim()}>{children}</span>;
}

export function Tag({ children, className = '' }) {
  return <span className={`qc-tag ${className}`.trim()}>{children}</span>;
}

