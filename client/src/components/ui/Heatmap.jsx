import './Heatmap.css';

export function Heatmap({ cells = [], label }) {
  if (!cells.length) return null;

  return (
    <div className="qc-heatmap" role="grid" aria-label={label}>
      {cells.map((cell) => {
        const count = Number(cell.count) || 0;
        const level = count === 0 ? 0 : count <= 2 ? 1 : count <= 5 ? 2 : 3;
        return (
          <span
            key={cell.date}
            className={`qc-heatmap__cell qc-heatmap__cell--l${level}`}
            title={`${cell.date}: ${count}`}
            aria-label={`${cell.date}: ${count}`}
          />
        );
      })}
    </div>
  );
}

