import { Lock } from 'lucide-react';
import { ProgressBar } from './Progress.jsx';
import './BadgeCard.css';

export function BadgeCard({ title, description, icon = null, unlocked = false, progress = null }) {
  return (
    <article className={`qc-badge-card ${unlocked ? 'qc-badge-card--unlocked' : 'qc-badge-card--locked'}`}>
      <div className="qc-badge-card__icon">
        {unlocked ? icon : <Lock size={18} aria-hidden="true" />}
      </div>
      <div className="qc-badge-card__body">
        <h4 className="qc-badge-card__title">{title}</h4>
        <p className="qc-badge-card__desc">{description}</p>
        {!unlocked && typeof progress === 'number' ? (
          <div className="qc-badge-card__progress">
            <ProgressBar value={progress} label={title} />
          </div>
        ) : null}
      </div>
    </article>
  );
}

