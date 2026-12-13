import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { t } from '../../i18n/index.js';
import './Input.css';

export function Input({ id, label, hint, error, className = '', ...rest }) {
  return (
    <div className={`qc-field ${className}`.trim()}>
      {label ? (
        <label htmlFor={id} className="qc-field__label">
          {label}
        </label>
      ) : null}
      <input
        id={id}
        className={`qc-field__control ${error ? 'qc-field__control--error' : ''}`.trim()}
        aria-invalid={Boolean(error) || undefined}
        {...rest}
      />
      {error ? (
        <span className="qc-field__error" role="alert">
          {error}
        </span>
      ) : hint ? (
        <span className="qc-field__hint">{hint}</span>
      ) : null}
    </div>
  );
}

export function PasswordInput({ id, label, hint, error, className = '', ...rest }) {
  const [visible, setVisible] = useState(false);

  return (
    <div className={`qc-field ${className}`.trim()}>
      {label ? (
        <label htmlFor={id} className="qc-field__label">
          {label}
        </label>
      ) : null}
      <div className="qc-field__password-wrap">
        <input
          id={id}
          type={visible ? 'text' : 'password'}
          className={`qc-field__control qc-field__control--with-icon ${error ? 'qc-field__control--error' : ''}`.trim()}
          aria-invalid={Boolean(error) || undefined}
          {...rest}
        />
        <button
          type="button"
          className="qc-field__toggle"
          onClick={() => setVisible((prev) => !prev)}
          aria-label={visible ? t('auth.hidePassword') : t('auth.showPassword')}
        >
          {visible ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
        </button>
      </div>
      {error ? (
        <span className="qc-field__error" role="alert">
          {error}
        </span>
      ) : hint ? (
        <span className="qc-field__hint">{hint}</span>
      ) : null}
    </div>
  );
}

export function Select({ id, label, hint, error, options = [], children, className = '', ...rest }) {
  return (
    <div className={`qc-field ${className}`.trim()}>
      {label ? (
        <label htmlFor={id} className="qc-field__label">
          {label}
        </label>
      ) : null}
      <select
        id={id}
        className={`qc-field__control ${error ? 'qc-field__control--error' : ''}`.trim()}
        aria-invalid={Boolean(error) || undefined}
        {...rest}
      >
        {children ||
          options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
      </select>
      {error ? (
        <span className="qc-field__error" role="alert">
          {error}
        </span>
      ) : hint ? (
        <span className="qc-field__hint">{hint}</span>
      ) : null}
    </div>
  );
}

export function Textarea({ id, label, hint, error, className = '', rows = 4, ...rest }) {
  return (
    <div className={`qc-field ${className}`.trim()}>
      {label ? (
        <label htmlFor={id} className="qc-field__label">
          {label}
        </label>
      ) : null}
      <textarea
        id={id}
        rows={rows}
        className={`qc-field__control qc-field__textarea ${error ? 'qc-field__control--error' : ''}`.trim()}
        aria-invalid={Boolean(error) || undefined}
        {...rest}
      />
      {error ? (
        <span className="qc-field__error" role="alert">
          {error}
        </span>
      ) : hint ? (
        <span className="qc-field__hint">{hint}</span>
      ) : null}
    </div>
  );
}

