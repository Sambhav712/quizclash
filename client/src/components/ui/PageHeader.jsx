import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import './PageHeader.css';

export function PageHeader({ title, subtitle, actions = null, badge = null }) {
  return (
    <header className="qc-page-header card">
      <div className="qc-page-header__main">
        {badge ? <div className="qc-page-header__badge">{badge}</div> : null}
        <h1 className="qc-page-header__title">{title}</h1>
        {subtitle ? <p className="qc-page-header__subtitle">{subtitle}</p> : null}
      </div>
      {actions ? <div className="qc-page-header__actions">{actions}</div> : null}
    </header>
  );
}

export function Breadcrumbs({ items = [] }) {
  return (
    <nav className="qc-breadcrumbs" aria-label="Breadcrumb">
      {items.map((item, idx) => (
        <span key={item.label} className="qc-breadcrumbs__item">
          {idx > 0 ? <ChevronRight size={14} aria-hidden="true" /> : null}
          {item.to ? <Link to={item.to}>{item.label}</Link> : <span>{item.label}</span>}
        </span>
      ))}
    </nav>
  );
}

