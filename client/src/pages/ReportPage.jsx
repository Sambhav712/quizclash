import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, CheckCircle2, Clock, Sparkles, TrendingUp } from 'lucide-react';
import { roomApi } from '../services/roomApi.js';
import { buildResultPath, ROUTES } from '../constants/routes.constants.js';
import { formatMs } from '../utils/formatTime.js';
import { t } from '../i18n/index.js';
import { PageHeader } from '../components/ui/PageHeader.jsx';
import { StatCard, Card } from '../components/ui/Card.jsx';
import { BarChart } from '../components/ui/DataDisplay.jsx';
import { Badge } from '../components/ui/Badge.jsx';
import { EmptyState, ErrorState, Skeleton } from '../components/ui/Feedback.jsx';
import './ReportPage.css';

export default function ReportPage() {
  const { id: roomId } = useParams();

  const { data, isLoading, error } = useQuery({
    queryKey: ['room-report', roomId],
    queryFn: () => roomApi.getReport(roomId),
    enabled: Boolean(roomId),
  });

  if (isLoading) {
    return (
      <main className="container page-shell">
        <Skeleton className="report-page__skeleton-lg" />
        <Skeleton className="report-page__skeleton-md" />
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

  const summary = data.aiSummary || {};
  const topicStats = Array.isArray(summary.topicAccuracy)
    ? summary.topicAccuracy.map((item) => ({ label: item.topic, value: item.accuracy }))
    : [{ label: data.room.topic, value: data.personal.accuracy }];

  const strengths = Array.isArray(summary.strengths) ? summary.strengths : [];
  const weaknesses = Array.isArray(summary.weakAreas) ? summary.weakAreas : [];
  const tips = Array.isArray(summary.recommendations) ? summary.recommendations : [];

  return (
    <main className="container page-shell report-page">
      <PageHeader
        badge={<Badge variant="primary">{data.room.topic}</Badge>}
        title={t('report.title')}
        subtitle={summary.headline || t('report.subtitle')}
        actions={
          <>
            <Link to={buildResultPath(roomId)} className="btn btn--secondary">
              <ArrowLeft size={16} aria-hidden="true" />
              <span>{t('report.backToResults')}</span>
            </Link>
            <Link to={ROUTES.WRONG_QUESTIONS} className="btn btn--primary">
              {t('result.reviewWrong')}
            </Link>
          </>
        }
      />

      <section className="report-page__stats">
        <StatCard
          label={t('result.score')}
          value={data.personal.score ?? 0}
          icon={<TrendingUp size={18} aria-hidden="true" />}
        />
        <StatCard
          label={t('result.accuracy')}
          value={data.personal.accuracy ?? 0}
          suffix="%"
          accent="success"
          icon={<CheckCircle2 size={18} aria-hidden="true" />}
        />
        <StatCard
          label={t('result.avgTime')}
          value={formatMs(data.personal.avgTimeMs)}
          animate={false}
          accent="secondary"
          icon={<Clock size={18} aria-hidden="true" />}
        />
      </section>

      <div className="report-page__grid">
        <Card className="stack-md">
          <h3>{t('report.topicAccuracyTitle')}</h3>
          <BarChart items={topicStats} valueSuffix="%" />
        </Card>

        <Card className="stack-md">
          <h3>{t('report.strengthsTitle')}</h3>
          {strengths.length > 0 ? (
            <ul className="report-page__list">
              {strengths.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          ) : (
            <p className="text-muted">{t('report.emptySummary')}</p>
          )}
        </Card>

        <Card className="stack-md">
          <h3>{t('report.weakAreasTitle')}</h3>
          {weaknesses.length > 0 ? (
            <ul className="report-page__list">
              {weaknesses.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          ) : (
            <p className="text-muted">{t('report.emptySummary')}</p>
          )}
        </Card>

        <Card className="stack-md">
          <h3>{t('report.planTitle')}</h3>
          {tips.length > 0 ? (
            <ul className="report-page__list">
              {tips.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          ) : (
            <EmptyState
              icon={<Sparkles size={22} aria-hidden="true" />}
              title={t('report.planTitle')}
              description={t('report.emptySummary')}
            />
          )}
        </Card>
      </div>
    </main>
  );
}

