import './Controls.css';

export function Checkbox({ id, label, checked, onChange, disabled = false }) {
  return (
    <label htmlFor={id} className={`qc-check ${disabled ? 'qc-check--disabled' : ''}`.trim()}>
      <input
        id={id}
        type="checkbox"
        className="qc-check__input"
        checked={checked}
        onChange={(e) => onChange?.(e.target.checked)}
        disabled={disabled}
      />
      <span className="qc-check__label">{label}</span>
    </label>
  );
}

export function Toggle({ id, label, hint, checked, onChange, disabled = false }) {
  return (
    <div className="qc-toggle-row">
      <div className="qc-toggle-row__text">
        {label ? (
          <label htmlFor={id} className="qc-toggle-row__label">
            {label}
          </label>
        ) : null}
        {hint ? <span className="qc-toggle-row__hint">{hint}</span> : null}
      </div>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        className={`qc-toggle ${checked ? 'qc-toggle--on' : ''}`.trim()}
        onClick={() => onChange?.(!checked)}
      >
        <span className="qc-toggle__thumb" />
      </button>
    </div>
  );
}

