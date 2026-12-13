import { Loader2 } from 'lucide-react';
import './Feedback.css';

export function Skeleton({ className = '' }) {
  return <div className={`qc-skeleton ${className}`.trim()} aria-hidden="true" />;
}

export function Spinner({ size = 20, label }) {
  return (
    <span className="qc-spinner" role="status" aria-label={label || 'Loading'}>
      <Loader2 size={size} className="qc-spinner__icon" aria-hidden="true" />
      {label ? <span className="qc-spinner__label">{label}</span> : null}
    </span>
  );
}

export function EmptyState({ icon = null, title, description, action = null }) {
  return (
    <div className="qc-empty card">
      {icon ? <div className="qc-empty__icon">{icon}</div> : null}
      <h3 className="qc-empty__title">{title}</h3>
      {description ? <p className="qc-empty__desc">{description}</p> : null}
      {action ? <div className="qc-empty__action">{action}</div> : null}
    </div>
  );
}

export function ErrorState({ title, message, action = null }) {
  return (
    <div className="qc-error card" role="alert">
      <h3 className="qc-error__title">{title}</h3>
      {message ? <p className="qc-error__desc">{message}</p> : null}
      {action ? <div className="qc-empty__action">{action}</div> : null}
    </div>
  );
}

