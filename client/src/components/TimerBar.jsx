import { formatSeconds } from '../utils/formatTime.js';
import { t } from '../i18n/index.js';
import './TimerBar.css';

export function TimerBar({ remainingMs, progressPct }) {
  const isLow = remainingMs > 0 && remainingMs <= 5000;

  return (
    <div className="timer-bar" aria-label={t('game.timeLeft')}>
      <div className="timer-bar__header">
        <span className="timer-bar__label">{t('game.timeLeft')}</span>
        <span className={`timer-bar__value ${isLow ? 'timer-bar__value--low' : ''}`.trim()}>
          {formatSeconds(remainingMs)}
        </span>
      </div>
      <div className="timer-bar__track">
        <div
          className={`timer-bar__fill ${isLow ? 'timer-bar__fill--low' : ''}`.trim()}
          style={{ '--timer-width': `${progressPct}%` }}
        />
      </div>
    </div>
  );
}
