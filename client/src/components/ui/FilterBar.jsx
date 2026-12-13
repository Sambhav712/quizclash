import './FilterBar.css';

export function FilterBar({ children, className = '' }) {
  return <div className={`qc-filter-bar ${className}`.trim()}>{children}</div>;
}

