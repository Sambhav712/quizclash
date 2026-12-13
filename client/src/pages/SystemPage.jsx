import { Link } from 'react-router-dom';
import { AlertTriangle, ShieldOff, Wrench } from 'lucide-react';
import { ROUTES } from '../constants/routes.constants.js';
import { t } from '../i18n/index.js';
import './SystemPage.css';

function SystemShell({ icon, title, body, actionTo = ROUTES.DASHBOARD, actionLabel }) {
  return (
    <main className="container system-page">
      <section className="card system-page__card">
        <div className="system-page__icon">{icon}</div>
        <h1>{title}</h1>
        <p className="text-muted">{body}</p>
        <Link to={actionTo} className="btn btn--primary">
          {actionLabel || t('app.backToHome')}
        </Link>
      </section>
    </main>
  );
}

export function ForbiddenPage() {
  return (
    <SystemShell
      icon={<ShieldOff size={28} aria-hidden="true" />}
      title={t('app.forbiddenTitle')}
      body={t('app.forbiddenBody')}
    />
  );
}

export function ErrorPage() {
  return (
    <SystemShell
      icon={<AlertTriangle size={28} aria-hidden="true" />}
      title={t('app.errorTitle')}
      body={t('app.errorRefresh')}
    />
  );
}

export function MaintenancePage() {
  return (
    <SystemShell
      icon={<Wrench size={28} aria-hidden="true" />}
      title={t('app.maintenanceTitle')}
      body={t('app.maintenanceBody')}
    />
  );
}

export function LegalPage({ type = 'privacy' }) {
  const titleKey =
    type === 'terms'
      ? 'legal.termsTitle'
      : type === 'cookies'
        ? 'legal.cookiesTitle'
        : 'legal.privacyTitle';
  const bodyKey =
    type === 'terms'
      ? 'legal.termsBody'
      : type === 'cookies'
        ? 'legal.cookiesBody'
        : 'legal.privacyBody';

  return (
    <main className="container container--narrow page-shell">
      <article className="card stack-md system-page__legal">
        <h1>{t(titleKey)}</h1>
        <p className="text-muted">{t(bodyKey)}</p>
        <div>
          <Link to={ROUTES.HOME} className="btn btn--secondary">
            {t('app.backToHome')}
          </Link>
        </div>
      </article>
    </main>
  );
}

