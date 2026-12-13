import { Link } from 'react-router-dom';
import { ROUTES } from '../constants/routes.constants.js';
import { t } from '../i18n/index.js';

export default function NotFoundPage() {
  return (
    <main className="container page-shell">
      <section className="card stack-md">
        <h1>{t('app.notFoundTitle')}</h1>
        <p className="text-muted">{t('app.notFoundBody')}</p>
        <Link to={ROUTES.DASHBOARD} className="btn btn--primary">
          {t('app.backToDashboard')}
        </Link>
      </section>
    </main>
  );
}
