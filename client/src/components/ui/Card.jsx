import { TrendingDown, TrendingUp } from 'lucide-react';
import { useCountUp } from '../../hooks/useGsapReveal.js';
import './Card.css';

export function Card({ children, className = '', hoverable = false, elevated = false, ...rest }) {
  const classes = [
    'qc-card',
    hoverable ? 'qc-card--hoverable' : '',
    elevated ? 'qc-card--elevated' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');
  return (
    <div className={classes} {...rest}>
      {children}
    </div>
  );
}

export function StatCard({
  label,
  value,
  suffix = '',
  icon = null,
  accent = 'primary',
  animate = true,
  trend = null,
}) {
  const numeric = typeof value === 'number' ? value : Number.NaN;
  const shouldCount = animate && Number.isFinite(numeric);
  const countRef = useCountUp(shouldCount ? numeric : 0, { suffix });

  return (
    <div className={`qc-stat qc-stat--${accent}`}>
      <div className="qc-stat__head">
        <span className="qc-stat__label">{label}</span>
        {icon ? <span className="qc-stat__icon">{icon}</span> : null}
      </div>
      <strong ref={shouldCount ? countRef : undefined} className="qc-stat__value">
        {shouldCount ? `${numeric}${suffix}` : value}
      </strong>
      {trend ? (
        <span className={`qc-stat__trend qc-stat__trend--${trend.direction || 'neutral'}`}>
          {trend.direction === 'up' ? (
            <TrendingUp size={13} aria-hidden="true" />
          ) : trend.direction === 'down' ? (
            <TrendingDown size={13} aria-hidden="true" />
          ) : null}
          <span>{trend.label}</span>
        </span>
      ) : null}
    </div>
  );
}
