import { useQuery } from '@tanstack/react-query';
import { adminApi } from '../../services/adminApi.js';
import { t } from '../../i18n/index.js';
import { PageHeader } from '../../components/ui/PageHeader.jsx';
import { Card, StatCard } from '../../components/ui/Card.jsx';
import { BarChart, DataTable } from '../../components/ui/DataDisplay.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { ErrorState, Skeleton } from '../../components/ui/Feedback.jsx';
import './AdminPages.css';

export default function AdminDashboardPage() {
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['admin-analytics'],
    queryFn: adminApi.getAnalytics,
  });

  if (isLoading) {
    return (
      <div className="stack-md">
        <Skeleton className="admin-page__skeleton" />
      </div>
    );
  }
  if (error) {
    return (
      <ErrorState
        title={t('app.errorTitle')}
        message={error.message}
        action={
          <Button variant="secondary" onClick={() => refetch()}>
            {t('app.retry')}
          </Button>
        }
      />
    );
  }
  if (!data) return null;

  const stats = [
    { label: t('admin.analytics.users'), value: data.totalUsers ?? 0 },
    { label: t('admin.analytics.rooms'), value: data.totalRooms ?? 0 },
    { label: t('admin.analytics.liveRooms'), value: data.liveRooms ?? 0, accent: 'secondary' },
    { label: t('admin.analytics.questions'), value: data.totalQuestions ?? 0 },
    { label: t('admin.analytics.openReports'), value: data.openReports ?? 0, accent: 'warning' },
    { label: t('admin.analytics.aiCalls'), value: data.aiCalls ?? 0 },
  ];

  const topicRows = data.topicAccuracy || [];
  const columns = [
    { key: 'topic', label: t('dashboard.topic'), sortable: true },
    { key: 'accuracy', label: t('result.accuracy'), sortable: true, render: (r) => `${r.accuracy}%` },
    { key: 'total', label: t('dashboard.questions'), sortable: true },
  ];

  return (
    <div className="stack-md">
      <PageHeader title={t('admin.analytics.title')} />

      <div className="admin-page__grid">
        {stats.map((s) => (
          <StatCard key={s.label} label={s.label} value={s.value} accent={s.accent || 'primary'} />
        ))}
      </div>

      <Card className="stack-md">
        <h4>{t('admin.analytics.topicAccuracy')}</h4>
        {topicRows.length > 0 ? (
          <>
            <BarChart
              items={topicRows.map((row) => ({ label: row.topic, value: row.accuracy }))}
              valueSuffix="%"
            />
            <DataTable columns={columns} rows={topicRows} />
          </>
        ) : (
          <p className="text-muted">{t('wrong.empty')}</p>
        )}
      </Card>
    </div>
  );
}
