import './Progress.css';

export function ProgressBar({ value = 0, label, tone = 'primary' }) {
  const clamped = Math.max(0, Math.min(100, Number(value) || 0));
  return (
    <div className="qc-progress" aria-label={label}>
      <div
        className={`qc-progress__fill qc-progress__fill--${tone}`}
        style={{ '--progress-value': `${clamped}%` }}
      />
    </div>
  );
}

export function CircularTimer({ remainingMs = 0, progressPct = 0, size = 76 }) {
  const clamped = Math.max(0, Math.min(100, Number(progressPct) || 0));
  const seconds = Math.max(0, Math.ceil((Number(remainingMs) || 0) / 1000));
  const radius = 32;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - clamped / 100);
  const tone = clamped <= 20 ? 'danger' : clamped <= 45 ? 'warning' : 'primary';

  return (
    <div
      className={`qc-circ-timer qc-circ-timer--${tone}`}
      style={{ '--timer-size': `${size}px` }}
      role="timer"
      aria-live="off"
    >
      <svg viewBox="0 0 76 76" className="qc-circ-timer__svg">
        <circle cx="38" cy="38" r={radius} className="qc-circ-timer__track" />
        <circle
          cx="38"
          cy="38"
          r={radius}
          className="qc-circ-timer__ring"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
        />
      </svg>
      <span className="qc-circ-timer__value">{seconds}s</span>
    </div>
  );
}

