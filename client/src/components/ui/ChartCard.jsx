import { Card } from './Card.jsx';
import './ChartCard.css';

export function ChartCard({ title, subtitle = '', actions = null, children }) {
  return (
    <Card className="qc-chart-card stack-md">
      <div className="qc-chart-card__head">
        <div className="qc-chart-card__titles">
          <h4 className="qc-chart-card__title">{title}</h4>
          {subtitle ? <span className="qc-chart-card__subtitle">{subtitle}</span> : null}
        </div>
        {actions ? <div className="qc-chart-card__actions">{actions}</div> : null}
      </div>
      <div className="qc-chart-card__body">{children}</div>
    </Card>
  );
}

export function AreaLineChart({ points = [], height = 160, label = '' }) {
  if (!points.length) return null;

  const maxVal = Math.max(...points.map((p) => Number(p.value) || 0), 100);
  const width = 480;
  const padX = 16;
  const padY = 16;
  const innerW = width - padX * 2;
  const innerH = height - padY * 2;

  const coords = points.map((p, idx) => {
    const x =
      points.length === 1 ? width / 2 : padX + (idx / (points.length - 1)) * innerW;
    const y = padY + innerH - ((Number(p.value) || 0) / maxVal) * innerH;
    return { x, y, label: p.label, value: p.value };
  });

  const linePath = coords.map((c, idx) => `${idx === 0 ? 'M' : 'L'} ${c.x} ${c.y}`).join(' ');
  const areaPath = `${linePath} L ${coords[coords.length - 1].x} ${height - padY} L ${coords[0].x} ${height - padY} Z`;

  return (
    <div className="qc-area-chart">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="qc-area-chart__svg"
        role="img"
        aria-label={label}
      >
        <path d={areaPath} className="qc-area-chart__fill" />
        <path d={linePath} className="qc-area-chart__line" />
        {coords.map((c) => (
          <circle key={c.label} cx={c.x} cy={c.y} r="4" className="qc-area-chart__dot" />
        ))}
      </svg>
      <div className="qc-area-chart__labels">
        {coords.map((c) => (
          <span key={c.label}>{c.label}</span>
        ))}
      </div>
    </div>
  );
}

