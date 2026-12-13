import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Award, BarChart3, BookOpen, RotateCcw, Trophy } from 'lucide-react';
import { roomApi } from '../services/roomApi.js';
import { buildReportPath, ROUTES } from '../constants/routes.constants.js';
import { formatMs } from '../utils/formatTime.js';
import { t } from '../i18n/index.js';
import { Avatar } from '../components/ui/Avatar.jsx';
import { PageHeader } from '../components/ui/PageHeader.jsx';
import { Card, StatCard } from '../components/ui/Card.jsx';
import { Podium } from '../components/ui/Podium.jsx';
import { DataTable } from '../components/ui/DataDisplay.jsx';
import { Badge } from '../components/ui/Badge.jsx';
import { Button } from '../components/ui/Button.jsx';
import { ErrorState, Skeleton } from '../components/ui/Feedback.jsx';
import './ResultPage.css';

export default function ResultPage() {
  const { id: roomId } = useParams();

  const { data, isLoading, error, refetch } = useQuery({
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
        <ErrorState
          title={t('app.errorTitle')}
          message={error.message}
          action={
            <Button variant="secondary" onClick={() => refetch()}>
              {t('app.retry')}
            </Button>
          }
        />
      </main>
    );
  }
  if (!data) return null;

  const topThree = data.ranking.slice(0, 3);
  const columns = [
    { key: 'rank', label: '#', sortable: true, render: (r) => `#${r.rank}` },
    {
      key: 'username',
      label: t('auth.username'),
      sortable: true,
      render: (r) => (
        <div className="result-page__table-user">
          <Avatar name={r.username} color={r.color} size="sm" />
          <strong>{r.username}</strong>
        </div>
      ),
    },
    { key: 'accuracy', label: t('result.accuracy'), sortable: true, render: (r) => `${r.accuracy}%` },
    {
      key: 'fastestSolveMs',
      label: t('result.fastest'),
      sortable: true,
      render: (r) => formatMs(r.fastestSolveMs),
    },
    { key: 'score', label: t('result.score'), sortable: true },
  ];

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
        <Card className="stack-md">
          <h4>
            <Trophy size={18} aria-hidden="true" /> {t('result.podiumTitle')}
          </h4>
          <Podium entries={topThree} />
        </Card>
      ) : null}

      <div className="result-page__grid">
        <Card className="stack-md">
          <h4>{t('result.personalTitle')}</h4>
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
          <h4>
            <Award size={18} aria-hidden="true" /> {t('result.rankingTitle')}
          </h4>
          <DataTable columns={columns} rows={data.ranking} />
        </Card>
      </div>
    </main>
  );
}
