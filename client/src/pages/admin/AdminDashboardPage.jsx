import { useQuery } from '@tanstack/react-query';
import { adminApi } from '../../services/adminApi.js';
import { Loader } from '../../components/Loader.jsx';
import { t } from '../../i18n/index.js';
import './AdminPages.css';

export default function AdminDashboardPage() {
  const { data, isLoading, error } = useQuery({
    queryKey: ['admin-analytics'],
    queryFn: adminApi.getAnalytics,
  });

  if (isLoading) return <Loader label={t('app.loading')} />;
  if (error) return <p className="error-text">{error.message}</p>;
  if (!data) return null;

  const stats = [
    { label: t('admin.analytics.users'), value: data.totalUsers },
    { label: t('admin.analytics.rooms'), value: data.totalRooms },
    { label: t('admin.analytics.liveRooms'), value: data.liveRooms },
    { label: t('admin.analytics.questions'), value: data.totalQuestions },
    { label: t('admin.analytics.openReports'), value: data.openReports },
    { label: t('admin.analytics.aiCalls'), value: data.aiCalls },
  ];

  return (
    <div className="stack-md">
      <h1>{t('admin.analytics.title')}</h1>

      <div className="admin-page__grid">
        {stats.map((s) => (
          <section key={s.label} className="card admin-page__stat">
            <span className="text-muted">{s.label}</span>
            <strong className="admin-page__stat-value">{s.value}</strong>
          </section>
        ))}
      </div>

      <section className="card stack-md">
        <h2>{t('admin.analytics.topicAccuracy')}</h2>
        {data.topicAccuracy?.length > 0 ? (
          <table className="admin-page__table">
            <thead>
              <tr>
                <th className="admin-page__cell">{t('dashboard.topic')}</th>
                <th className="admin-page__cell">{t('result.accuracy')}</th>
                <th className="admin-page__cell">{t('dashboard.questions')}</th>
              </tr>
            </thead>
            <tbody>
              {data.topicAccuracy.map((row) => (
                <tr key={row.topic}>
                  <td className="admin-page__cell">{row.topic}</td>
                  <td className="admin-page__cell">{row.accuracy}%</td>
                  <td className="admin-page__cell">{row.total}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="text-muted">{t('wrong.empty')}</p>
        )}
      </section>
    </div>
  );
}

