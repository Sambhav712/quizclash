import { Lightbulb, ShieldCheck, Trophy, Video } from 'lucide-react';
import { t } from '../i18n/index.js';
import './AuthLayout.css';

export function AuthLayout({ children }) {
  return (
    <main className="container auth-layout">
      <section className="auth-layout__visual card">
        <span className="auth-layout__brand">
          <Trophy size={18} aria-hidden="true" />
          <span>{t('app.brand')}</span>
        </span>
        <h2 className="auth-layout__title">{t('auth.visualTitle')}</h2>
        <p className="auth-layout__subtitle">{t('auth.visualSubtitle')}</p>
        <div className="auth-layout__highlights">
          <div className="auth-layout__highlight">
            <Lightbulb size={18} aria-hidden="true" />
            <span>{t('landing.features.solutionsTitle')}</span>
          </div>
          <div className="auth-layout__highlight">
            <Video size={18} aria-hidden="true" />
            <span>{t('landing.features.videoTitle')}</span>
          </div>
          <div className="auth-layout__highlight">
            <ShieldCheck size={18} aria-hidden="true" />
            <span>{t('landing.features.chatTitle')}</span>
          </div>
        </div>
      </section>

      <section className="auth-layout__form-card card">{children}</section>
    </main>
  );
}

