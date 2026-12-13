import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { roomApi } from '../services/roomApi.js';
import { ROUTES } from '../constants/routes.constants.js';
import { formatMs } from '../utils/formatTime.js';
import { PlayerAvatar } from '../components/PlayerAvatar.jsx';
import { Loader } from '../components/Loader.jsx';
import { t } from '../i18n/index.js';
import './ResultPage.css';

export default function ResultPage() {
  const { id: roomId } = useParams();

  const { data, isLoading, error } = useQuery({
    queryKey: ['room-report', roomId],
    queryFn: () => roomApi.getReport(roomId),
    enabled: Boolean(roomId),
  });

  if (isLoading) return <Loader label={t('result.loading')} />;
  if (error) {
    return (
      <main className="container page-shell">
        <p className="error-text">{error.message}</p>
      </main>
    );
  }
  if (!data) return null;

  return (
    <main className="container page-shell">
      <section className="card result-page__header">
        <div>
          <h1>
            {t('result.title')} — {data.room.topic}
          </h1>
          <p className="text-muted">
            {data.room.mode} · {data.room.difficulty}
          </p>
        </div>
        <div className="row-wrap">
          <Link to={ROUTES.WRONG_QUESTIONS} className="btn btn--secondary">
            {t('result.reviewWrong')}
          </Link>
          <Link to={ROUTES.DASHBOARD} className="btn btn--primary">
            {t('app.backToDashboard')}
          </Link>
        </div>
      </section>

      <div className="result-page__grid">
        <section className="card stack-md">
          <h2>{t('result.personalTitle')}</h2>
          <div className="result-page__stats">
            <div className="result-page__stat">
              <span className="text-muted">{t('result.score')}</span>
              <strong>{data.personal.score}</strong>
            </div>
            <div className="result-page__stat">
              <span className="text-muted">{t('result.accuracy')}</span>
              <strong>{data.personal.accuracy}%</strong>
            </div>
            <div className="result-page__stat">
              <span className="text-muted">{t('result.avgTime')}</span>
              <strong>{formatMs(data.personal.avgTimeMs)}</strong>
            </div>
          </div>

          {data.aiSummary?.headline ? <p>{data.aiSummary.headline}</p> : null}
        </section>

        <section className="card stack-md">
          <h2>{t('result.rankingTitle')}</h2>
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
        </section>
      </div>
    </main>
  );
}
