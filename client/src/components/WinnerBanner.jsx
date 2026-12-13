import { t } from '../i18n/index.js';
import './WinnerBanner.css';

export function WinnerBanner({ winner, timedOut }) {
  if (!winner && !timedOut) return null;

  if (timedOut && !winner) {
    return (
      <div className="winner-banner winner-banner--timeout" role="status">
        {t('game.timeoutBanner')}
      </div>
    );
  }

  return (
    <div
      className="winner-banner"
      style={{ '--player-color': winner.color || 'var(--color-primary)' }}
      role="status"
    >
      {t('game.winnerBanner', {
        username: winner.username,
        points: winner.pointsDelta,
      })}
    </div>
  );
}
