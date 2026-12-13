import './Toast.css';

export function Toast({ message, variant = 'info', onDismiss }) {
  if (!message) return null;

  return (
    <div className={`toast toast--${variant}`} role="status">
      <span className="toast__text">{message}</span>
      {onDismiss ? (
        <button type="button" className="toast__close" onClick={onDismiss} aria-label="Dismiss">
          ×
        </button>
      ) : null}
    </div>
  );
}

