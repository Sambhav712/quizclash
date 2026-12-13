import { PlayerAvatar } from './PlayerAvatar.jsx';
import { t } from '../i18n/index.js';
import './Scoreboard.css';

export function Scoreboard({ players = [], hostId }) {
  return (
    <section className="scoreboard" aria-label={t('game.scoreboardTab')}>
      <h3 className="scoreboard__title">
        {t('game.scoreboardTitle', { count: players.length })}
      </h3>
      <ul className="scoreboard__list">
        {players.map((p, idx) => (
          <li
            key={p.userId}
            className={`scoreboard__item ${p.status === 'out' ? 'scoreboard__item--out' : ''}`.trim()}
            style={{ '--player-color': p.color || 'var(--color-primary)' }}
          >
            <span className="scoreboard__rank">#{idx + 1}</span>
            <PlayerAvatar username={p.username} color={p.color} />
            <div className="scoreboard__info">
              <span className="scoreboard__name">
                {p.username}
                {String(hostId) === String(p.userId) ? ' ★' : ''}
              </span>
              <span className="scoreboard__meta">{p.status}</span>
            </div>
            <span className="scoreboard__score">{p.score}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
