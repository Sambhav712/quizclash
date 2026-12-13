import { useQuery } from '@tanstack/react-query';
import { adminApi } from '../../services/adminApi.js';
import { Loader } from '../../components/Loader.jsx';
import { t } from '../../i18n/index.js';
import './AdminPages.css';

export default function AdminAuditPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['admin-audit'],
    queryFn: adminApi.listAuditLogs,
  });

  return (
    <div className="stack-md">
      <h1>{t('admin.audit.title')}</h1>
      <section className="card">
        {isLoading ? (
          <Loader label={t('app.loading')} />
        ) : !data?.items?.length ? (
          <p className="text-muted">{t('admin.audit.empty')}</p>
        ) : (
          <table className="admin-page__table">
            <tbody>
              {data.items.map((log) => (
                <tr key={log._id}>
                  <td className="admin-page__cell">{log.action}</td>
                  <td className="admin-page__cell">{log.actorId?.username || ''}</td>
                  <td className="admin-page__cell">{log.targetType}</td>
                  <td className="admin-page__cell">{new Date(log.createdAt).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  );
}

