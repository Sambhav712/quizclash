import './Tabs.css';

export function Tabs({ items = [], activeKey, onChange, className = '', label }) {
  return (
    <div className={`qc-tabs ${className}`.trim()} role="tablist" aria-label={label}>
      {items.map((item) => {
        const isActive = item.key === activeKey;
        return (
          <button
            key={item.key}
            type="button"
            role="tab"
            aria-selected={isActive}
            className={`qc-tabs__item ${isActive ? 'qc-tabs__item--active' : ''}`.trim()}
            onClick={() => onChange(item.key)}
          >
            {item.icon ? <span className="qc-tabs__icon">{item.icon}</span> : null}
            <span>{item.label}</span>
            {item.dot ? <span className="qc-tabs__dot" aria-label="Unread" /> : null}
          </button>
        );
      })}
    </div>
  );
}

