import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Award, BarChart3, BookOpen, RotateCcw, Trophy } from 'lucide-react';
import { roomApi } from '../services/roomApi.js';
import { buildReportPath, ROUTES } from '../constants/routes.constants.js';
import { formatMs } from '../utils/formatTime.js';
import { t } from '../i18n/index.js';
import { PlayerAvatar } from '../components/PlayerAvatar.jsx';
import { PageHeader } from '../components/ui/PageHeader.jsx';
import { Card, StatCard } from '../components/ui/Card.jsx';
import { Badge } from '../components/ui/Badge.jsx';
import { ErrorState, Skeleton } from '../components/ui/Feedback.jsx';
import './ResultPage.css';

export default function ResultPage() {
  const { id: roomId } = useParams();

  const { data, isLoading, error } = useQuery({
    queryKey: ['room-report', roomId],
    queryFn: () => roomApi.getReport(roomId),
    enabled: Boolean(roomId),
  });

  if (isLoading) {
    return (
      <main className="container page-shell">
        <Skeleton className="result-page__skeleton" />
      </main>
    );
  }
  if (error) {
    return (
      <main className="container page-shell">
        <ErrorState title={t('app.errorTitle')} message={error.message} />
      </main>
    );
  }
  if (!data) return null;

  const topThree = data.ranking.slice(0, 3);

  return (
    <main className="container page-shell">
      <PageHeader
        badge={<Badge variant="primary">{data.room.topic}</Badge>}
        title={t('result.title')}
        subtitle={`${data.room.mode} · ${data.room.difficulty}`}
        actions={
          <>
            <Link to={buildReportPath(roomId)} className="btn btn--secondary">
              <BarChart3 size={16} aria-hidden="true" />
              <span>{t('result.viewReport')}</span>
            </Link>
            <Link to={ROUTES.WRONG_QUESTIONS} className="btn btn--secondary">
              <BookOpen size={16} aria-hidden="true" />
              <span>{t('result.reviewWrong')}</span>
            </Link>
            <Link to={ROUTES.DASHBOARD} className="btn btn--primary">
              <RotateCcw size={16} aria-hidden="true" />
              <span>{t('result.playAgain')}</span>
            </Link>
          </>
        }
      />

      {topThree.length > 0 ? (
        <section className="card stack-md">
          <h2>
            <Trophy size={20} aria-hidden="true" /> {t('result.podiumTitle')}
          </h2>
          <div className="result-page__podium">
            {topThree.map((player) => (
              <div
                key={player.userId}
                className={`result-page__podium-card result-page__podium-card--${player.rank}`}
              >
                <span className="result-page__rank-pill">#{player.rank}</span>
                <PlayerAvatar username={player.username} color={player.color} />
                <strong>{player.username}</strong>
                <span className="result-page__podium-score">{player.score}</span>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      <div className="result-page__grid">
        <Card className="stack-md">
          <h2>{t('result.personalTitle')}</h2>
          <div className="result-page__stats">
            <StatCard label={t('result.score')} value={data.personal.score ?? 0} />
            <StatCard
              label={t('result.accuracy')}
              value={data.personal.accuracy ?? 0}
              suffix="%"
              accent="success"
            />
            <StatCard
              label={t('result.avgTime')}
              value={formatMs(data.personal.avgTimeMs)}
              animate={false}
              accent="secondary"
            />
          </div>
          {data.aiSummary?.headline ? <p className="text-muted">{data.aiSummary.headline}</p> : null}
        </Card>

        <Card className="stack-md">
          <h2>
            <Award size={20} aria-hidden="true" /> {t('result.rankingTitle')}
          </h2>
          <ul className="result-page__ranking">
            {data.ranking.map((r) => (
              <li key={r.userId} className="result-page__rank-row">
                <span className="result-page__rank">#{r.rank}</span>
                <PlayerAvatar username={r.username} color={r.color} />
                <div className="result-page__player">
                  <strong>{r.username}</strong>
                  <span className="text-muted">
                    {t('result.accuracy')} {r.accuracy}% · {formatMs(r.fastestSolveMs)}
                  </span>
                </div>
                <strong className="result-page__score">{r.score}</strong>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </main>
  );
}
