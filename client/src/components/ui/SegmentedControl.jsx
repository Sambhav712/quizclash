import './SegmentedControl.css';

export function SegmentedControl({ options = [], value, onChange, label }) {
  return (
    <div className="qc-segmented" role="group" aria-label={label}>
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            aria-pressed={active}
            className={`qc-segmented__btn ${active ? 'qc-segmented__btn--active' : ''}`.trim()}
            onClick={() => onChange(opt.value)}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

