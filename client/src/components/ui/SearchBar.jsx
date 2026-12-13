import { Search, X } from 'lucide-react';
import { t } from '../../i18n/index.js';
import './SearchBar.css';

export function SearchBar({ value, onChange, placeholder, className = '', id }) {
  return (
    <div className={`qc-search ${className}`.trim()}>
      <Search size={16} className="qc-search__icon" aria-hidden="true" />
      <input
        id={id}
        type="search"
        className="qc-search__input"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder || t('app.search')}
        aria-label={placeholder || t('app.search')}
      />
      {value ? (
        <button
          type="button"
          className="qc-search__clear"
          onClick={() => onChange('')}
          aria-label={t('app.close')}
        >
          <X size={14} aria-hidden="true" />
        </button>
      ) : null}
    </div>
  );
}

