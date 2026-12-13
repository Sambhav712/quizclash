import { Trophy } from 'lucide-react';
import { Avatar } from './Avatar.jsx';
import { useStaggerIn } from '../../hooks/useGsapReveal.js';
import './Podium.css';

export function Podium({ entries = [], scoreSuffix = '' }) {
  const containerRef = useStaggerIn('.qc-podium__slot', { scroll: false });
  if (!entries.length) return null;

  const topThree = entries.slice(0, 3);
  const ordered =
    topThree.length === 3 ? [topThree[1], topThree[0], topThree[2]] : topThree;

  return (
    <div ref={containerRef} className="qc-podium" aria-label="Top three">
      {ordered.map((entry) => {
        const rank = entry.rank || 1;
        return (
          <article
            key={entry.id || entry.userId || rank}
            className={`qc-podium__slot qc-podium__slot--rank-${rank}`}
          >
            <span className="qc-podium__rank">
              {rank === 1 ? <Trophy size={14} aria-hidden="true" /> : null}
              <span>#{rank}</span>
            </span>
            <Avatar name={entry.username} color={entry.color} size={rank === 1 ? 'lg' : 'md'} />
            <strong className="qc-podium__name">{entry.username}</strong>
            <span className="qc-podium__score">
              {entry.score ?? entry.wins ?? 0}
              {scoreSuffix}
            </span>
          </article>
        );
      })}
    </div>
  );
}

