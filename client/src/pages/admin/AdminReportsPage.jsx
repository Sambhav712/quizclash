import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { adminApi } from '../../services/adminApi.js';
import { REPORT_STATUSES } from '../../constants/game.constants.js';
import { Loader } from '../../components/Loader.jsx';
import { t } from '../../i18n/index.js';
import './AdminPages.css';

export default function AdminReportsPage() {
  const queryClient = useQueryClient();
  const { data: reports = [], isLoading } = useQuery({
    queryKey: ['admin-reports'],
    queryFn: () => adminApi.listReports(),
  });

  const resolveMutation = useMutation({
    mutationFn: ({ id, status }) => adminApi.resolveReport(id, status),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin-reports'] }),
  });

  return (
    <div className="stack-md">
      <h1>{t('admin.reports.title')}</h1>
      <section className="card">
        {isLoading ? (
          <Loader label={t('app.loading')} />
        ) : reports.length === 0 ? (
          <p className="text-muted">{t('admin.reports.empty')}</p>
        ) : (
          <ul className="admin-page__list">
            {reports.map((r) => (
              <li key={r._id} className="card stack-sm">
                <div className="row-wrap">
                  <strong>{r.targetType}</strong>
                  <span className="text-muted">{r.status}</span>
                </div>
                <p>{r.reason}</p>
                {r.status === REPORT_STATUSES.OPEN ? (
                  <div className="row-wrap">
                    <button
                      type="button"
                      className="btn btn--primary"
                      onClick={() =>
                        resolveMutation.mutate({ id: r._id, status: REPORT_STATUSES.RESOLVED })
                      }
                    >
                      {t('admin.reports.resolve')}
                    </button>
                    <button
                      type="button"
                      className="btn btn--secondary"
                      onClick={() =>
                        resolveMutation.mutate({ id: r._id, status: REPORT_STATUSES.DISMISSED })
                      }
                    >
                      {t('admin.reports.dismiss')}
                    </button>
                  </div>
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

