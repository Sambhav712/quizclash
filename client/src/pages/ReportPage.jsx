import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useMutation, useQuery } from '@tanstack/react-query';
import { ArrowLeft, CheckCircle2, Clock, Mail, Printer, Target, TrendingUp } from 'lucide-react';
import { roomApi } from '../services/roomApi.js';
import { buildResultPath, ROUTES } from '../constants/routes.constants.js';
import { formatMs } from '../utils/formatTime.js';
import { t } from '../i18n/index.js';
import { PageHeader } from '../components/ui/PageHeader.jsx';
import { StatCard, Card } from '../components/ui/Card.jsx';
import { BarChart } from '../components/ui/DataDisplay.jsx';
import { Badge } from '../components/ui/Badge.jsx';
import { Button } from '../components/ui/Button.jsx';
import { EmptyState, ErrorState, Skeleton } from '../components/ui/Feedback.jsx';
import './ReportPage.css';

function getStatusVariant(status) {
  if (status === 'fast' || status === 'optimal') return 'success';
  if (status === 'slow') return 'warning';
  return 'danger';
}

export default function ReportPage() {
  const { id: roomId } = useParams();
  const [emailStatus, setEmailStatus] = useState('');

  const { data, isLoading, error } = useQuery({
    queryKey: ['room-report', roomId],
    queryFn: () => roomApi.getReport(roomId),
    enabled: Boolean(roomId),
  });

  const emailMutation = useMutation({
    mutationFn: () => roomApi.emailReport(roomId),
    onSuccess: () => setEmailStatus(t('report.emailSent')),
    onError: (err) => setEmailStatus(err.message),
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
  const breakdown = Array.isArray(data.questionBreakdown) ? data.questionBreakdown : [];

  return (
    <main className="container page-shell report-page">
      <PageHeader
        badge={<Badge variant="primary">{data.room.topic}</Badge>}
        title={t('report.title')}
        subtitle={summary.headline || t('report.subtitle')}
        actions={
          <>
            <Button
              variant="secondary"
              loading={emailMutation.isPending}
              onClick={() => {
                setEmailStatus('');
                emailMutation.mutate();
              }}
              iconLeft={<Mail size={16} />}
            >
              {t('report.emailReport')}
            </Button>
            <Button variant="secondary" onClick={() => window.print()} iconLeft={<Printer size={16} />}>
              {t('report.printReport')}
            </Button>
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

      {emailStatus ? (
        <p className={emailMutation.isError ? 'error-text' : 'report-page__notice'} role="status">
          {emailStatus}
        </p>
      ) : null}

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
              icon={<Target size={22} aria-hidden="true" />}
              title={t('report.planTitle')}
              description={t('report.emptySummary')}
            />
          )}
        </Card>
      </div>

      {breakdown.length > 0 ? (
        <Card className="stack-md">
          <h3>{t('report.timeAnalysisTitle')}</h3>
          <div className="report-page__breakdown">
            {breakdown.map((item) => (
              <article key={item.questionId} className="report-page__q-item">
                <div className="report-page__q-head">
                  <div className="report-page__q-badges">
                    <Badge variant="neutral">#{item.orderIndex}</Badge>
                    <Badge variant={getStatusVariant(item.status)}>{item.status}</Badge>
                    <Badge variant="secondary">{item.difficulty}</Badge>
                  </div>
                  <span className="report-page__q-time">
                    {item.timeTakenMs !== null ? formatMs(item.timeTakenMs) : 'Timed out'} /{' '}
                    {item.timeLimitSec}s
                  </span>
                </div>
                <p className="report-page__q-text">{item.text}</p>
                <p className="report-page__q-tip">{item.tip}</p>
                {item.correctOptionText ? (
                  <p className="text-muted">
                    <strong>{t('wrong.correctAnswer')}:</strong> {item.correctOptionText}
                  </p>
                ) : null}
              </article>
            ))}
          </div>
        </Card>
      ) : null}
    </main>
  );
}
