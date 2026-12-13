import { Link } from 'react-router-dom';
import { ROUTES } from '../constants/routes.constants.js';
import { t } from '../i18n/index.js';
import './LandingPage.css';

const FEATURES = [
  {
    icon: '⚡',
    titleKey: 'landing.feature1Title',
    descKey: 'landing.feature1Desc',
  },
  {
    icon: '🎥',
    titleKey: 'landing.feature2Title',
    descKey: 'landing.feature2Desc',
  },
  {
    icon: '💡',
    titleKey: 'landing.feature3Title',
    descKey: 'landing.feature3Desc',
  },
  {
    icon: '📚',
    titleKey: 'landing.feature4Title',
    descKey: 'landing.feature4Desc',
  },
];

const STEPS = [
  {
    numKey: 'landing.step1Num',
    titleKey: 'landing.step1Title',
    descKey: 'landing.step1Desc',
  },
  {
    numKey: 'landing.step2Num',
    titleKey: 'landing.step2Title',
    descKey: 'landing.step2Desc',
  },
  {
    numKey: 'landing.step3Num',
    titleKey: 'landing.step3Title',
    descKey: 'landing.step3Desc',
  },
];

const PREVIEW_OPTIONS = [
  { label: 'A', text: 'Binary Search Tree', correct: false },
  { label: 'B', text: 'Hash Table', correct: true },
  { label: 'C', text: 'Linked List', correct: false },
  { label: 'D', text: 'Stack', correct: false },
];

export default function LandingPage() {
  return (
    <main className="landing">
      <section className="container landing__hero">
        <div className="landing__hero-content">
          <span className="landing__badge">{t('landing.badge')}</span>
          <h1 className="landing__title">
            {t('landing.title')}{' '}
            <span className="landing__title-accent">{t('landing.titleAccent')}</span>
          </h1>
          <p className="landing__subtitle">{t('landing.subtitle')}</p>

          <div className="landing__actions">
            <Link to={ROUTES.SIGNUP} className="btn btn--primary landing__cta">
              {t('landing.ctaPrimary')}
            </Link>
            <Link to={ROUTES.LOGIN} className="btn btn--secondary landing__cta">
              {t('landing.ctaSecondary')}
            </Link>
          </div>

          <div className="landing__stats">
            <div className="landing__stat">
              <strong>{t('landing.stat1Value')}</strong>
              <span>{t('landing.stat1Label')}</span>
            </div>
            <div className="landing__stat">
              <strong>{t('landing.stat2Value')}</strong>
              <span>{t('landing.stat2Label')}</span>
            </div>
            <div className="landing__stat">
              <strong>{t('landing.stat3Value')}</strong>
              <span>{t('landing.stat3Label')}</span>
            </div>
          </div>
        </div>

        <div className="card landing__preview" aria-hidden="true">
          <div className="landing__preview-top">
            <span className="landing__preview-pill">{t('landing.livePreviewLabel')}</span>
            <span className="landing__preview-timer">{t('landing.livePreviewTimer')}</span>
          </div>
          <div className="landing__preview-bar">
            <div className="landing__preview-bar-fill" />
          </div>
          <p className="landing__preview-question">{t('landing.livePreviewQuestion')}</p>
          <div className="landing__preview-options">
            {PREVIEW_OPTIONS.map((opt) => (
              <div
                key={opt.label}
                className={`landing__preview-option ${opt.correct ? 'landing__preview-option--correct' : ''}`.trim()}
              >
                <span className="landing__preview-opt-key">{opt.label}</span>
                <span>{opt.text}</span>
              </div>
            ))}
          </div>
          <div className="landing__preview-players">
            <span className="landing__player-chip landing__player-chip--a">Aarav · 240</span>
            <span className="landing__player-chip landing__player-chip--b">Diya · 180</span>
            <span className="landing__player-chip landing__player-chip--c">Live Video</span>
          </div>
        </div>
      </section>

      <section className="container landing__section">
        <div className="landing__section-head">
          <h2>{t('landing.featuresTitle')}</h2>
          <p className="text-muted">{t('landing.featuresSubtitle')}</p>
        </div>

        <div className="landing__features-grid">
          {FEATURES.map((feature) => (
            <article key={feature.titleKey} className="card landing__feature-card">
              <span className="landing__feature-icon" aria-hidden="true">
                {feature.icon}
              </span>
              <h3>{t(feature.titleKey)}</h3>
              <p className="text-muted">{t(feature.descKey)}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="container landing__section">
        <div className="landing__section-head">
          <h2>{t('landing.howTitle')}</h2>
        </div>

        <div className="landing__steps-grid">
          {STEPS.map((step) => (
            <article key={step.numKey} className="card landing__step-card">
              <span className="landing__step-num">{t(step.numKey)}</span>
              <h3>{t(step.titleKey)}</h3>
              <p className="text-muted">{t(step.descKey)}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="container landing__section">
        <div className="card landing__cta-banner">
          <div className="landing__cta-banner-text">
            <h2>{t('landing.ctaBannerTitle')}</h2>
            <p className="text-muted">{t('landing.ctaBannerSubtitle')}</p>
          </div>
          <Link to={ROUTES.SIGNUP} className="btn btn--primary landing__cta">
            {t('landing.ctaPrimary')}
          </Link>
        </div>
      </section>

      <footer className="container landing__footer">
        <p className="text-muted">{t('landing.footerNote')}</p>
      </footer>
    </main>
  );
}

