import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  CheckCircle2,
  FileText,
  Lightbulb,
  MessageSquareLock,
  Play,
  Timer,
  Trophy,
  Video,
} from 'lucide-react';
import { usePublicConfig } from '../hooks/usePublicConfig.js';
import {
  prefersReducedMotion,
  useGsapReveal,
  useStaggerIn,
} from '../hooks/useGsapReveal.js';
import {
  ANIMATION_DURATION,
  ANIMATION_EASE,
  ANIMATION_OFFSET,
} from '../constants/animation.constants.js';
import { ROUTES } from '../constants/routes.constants.js';
import { t } from '../i18n/index.js';
import { Badge } from '../components/ui/Badge.jsx';
import { Accordion } from '../components/ui/Accordion.jsx';
import './LandingPage.css';

const STEPS = [
  { numKey: 'landing.steps.s1Num', titleKey: 'landing.steps.s1Title', descKey: 'landing.steps.s1Desc' },
  { numKey: 'landing.steps.s2Num', titleKey: 'landing.steps.s2Title', descKey: 'landing.steps.s2Desc' },
  { numKey: 'landing.steps.s3Num', titleKey: 'landing.steps.s3Title', descKey: 'landing.steps.s3Desc' },
  { numKey: 'landing.steps.s4Num', titleKey: 'landing.steps.s4Title', descKey: 'landing.steps.s4Desc' },
];

const FEATURES = [
  { icon: Timer, titleKey: 'landing.features.raceTitle', descKey: 'landing.features.raceDesc' },
  { icon: Play, titleKey: 'landing.features.soloTitle', descKey: 'landing.features.soloDesc' },
  { icon: FileText, titleKey: 'landing.features.aiTitle', descKey: 'landing.features.aiDesc' },
  { icon: MessageSquareLock, titleKey: 'landing.features.chatTitle', descKey: 'landing.features.chatDesc' },
  { icon: Video, titleKey: 'landing.features.videoTitle', descKey: 'landing.features.videoDesc' },
  { icon: Lightbulb, titleKey: 'landing.features.solutionsTitle', descKey: 'landing.features.solutionsDesc' },
  { icon: BookOpen, titleKey: 'landing.features.mistakesTitle', descKey: 'landing.features.mistakesDesc' },
  { icon: BarChart3, titleKey: 'landing.features.reportsTitle', descKey: 'landing.features.reportsDesc' },
];

const FAQ_ITEMS = [
  { key: 'q1', question: t('landing.faqs.q1'), answer: t('landing.faqs.a1') },
  { key: 'q2', question: t('landing.faqs.q2'), answer: t('landing.faqs.a2') },
  { key: 'q3', question: t('landing.faqs.q3'), answer: t('landing.faqs.a3') },
  { key: 'q4', question: t('landing.faqs.q4'), answer: t('landing.faqs.a4') },
];

export default function LandingPage() {
  const { data: config } = usePublicConfig();
  const heroRef = useRef(null);
  const previewRef = useRef(null);
  const [previewSec, setPreviewSec] = useState(14);

  const howRef = useStaggerIn('.landing__step-card');
  const featuresRef = useStaggerIn('.landing__feature-card');
  const modesRef = useGsapReveal();
  const faqRef = useGsapReveal();
  const ctaRef = useGsapReveal();

  useEffect(() => {
    const id = setInterval(() => {
      setPreviewSec((prev) => (prev <= 1 ? 15 : prev - 1));
    }, 1000);
    return () => clearInterval(id);
  }, []);

  useLayoutEffect(() => {
    const hero = heroRef.current;
    if (!hero || prefersReducedMotion()) return undefined;

    const ctx = gsap.context(() => {
      gsap.from('.landing__hero-reveal', {
        opacity: 0,
        y: ANIMATION_OFFSET.HERO_Y,
        duration: ANIMATION_DURATION.HERO,
        stagger: 0.1,
        ease: ANIMATION_EASE.OUT,
        clearProps: 'transform,opacity',
      });

      if (previewRef.current) {
        gsap.to(previewRef.current, {
          y: -10,
          duration: 3.2,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
        });
      }
    }, hero);

    return () => ctx.revert();
  }, []);

  const topicCount = config?.topics?.length ?? 0;
  const modesCount = config?.featureFlags?.soloModeEnabled === false ? 1 : 2;
  const countOptions = config?.questionCountOptions?.length ? Math.max(...config.questionCountOptions) : 0;

  return (
    <main className="landing">
      <div className="landing__bg-glow" aria-hidden="true" />

      <section ref={heroRef} className="container landing__hero">
        <div className="landing__hero-content">
          <div className="landing__hero-reveal">
            <Badge variant="primary">{t('landing.badge')}</Badge>
          </div>
          <h1 className="landing__title landing__hero-reveal">
            {t('landing.title')}{' '}
            <span className="landing__title-accent">{t('landing.titleAccent')}</span>
          </h1>
          <p className="landing__subtitle landing__hero-reveal">{t('landing.subtitle')}</p>

          <div className="landing__actions landing__hero-reveal">
            <Link to={ROUTES.SIGNUP} className="btn btn--primary btn--lg">
              <span>{t('landing.ctaPrimary')}</span>
              <ArrowRight size={18} aria-hidden="true" />
            </Link>
            <Link to={ROUTES.LOGIN} className="btn btn--secondary btn--lg">
              {t('landing.ctaSecondary')}
            </Link>
          </div>

          <div className="landing__stats landing__hero-reveal">
            <div className="landing__stat">
              <strong>{topicCount > 0 ? topicCount : '15–120s'}</strong>
              <span>
                {topicCount > 0 ? t('landing.stats.topicsLabel') : 'Adaptive Timers'}
              </span>
            </div>
            <div className="landing__stat">
              <strong>{countOptions > 0 ? `${countOptions} Qs` : 'E2EE'}</strong>
              <span>
                {countOptions > 0 ? t('landing.stats.questionsLabel') : 'Encrypted Chat'}
              </span>
            </div>
            <div className="landing__stat">
              <strong>{modesCount}</strong>
              <span>{t('landing.stats.modesLabel')}</span>
            </div>
          </div>
        </div>

        <div ref={previewRef} className="card landing__preview" aria-hidden="true">
          <div className="landing__preview-top">
            <Badge variant="secondary">{t('landing.previewBadge')}</Badge>
            <span className="landing__preview-round">{t('landing.previewRound')}</span>
            <span className="landing__preview-timer">{previewSec}s</span>
          </div>

          <div className="landing__preview-bar">
            <div
              className="landing__preview-bar-fill"
              style={{ '--progress-value': `${Math.round((previewSec / 15) * 100)}%` }}
            />
          </div>

          <p className="landing__preview-question">{t('landing.previewQuestion')}</p>

          <div className="landing__preview-options">
            <div className="landing__preview-opt">
              <span className="landing__preview-key">1</span>
              <span>{t('landing.previewOptA')}</span>
            </div>
            <div className="landing__preview-opt landing__preview-opt--correct">
              <span className="landing__preview-key">2</span>
              <span>{t('landing.previewOptB')}</span>
            </div>
            <div className="landing__preview-opt">
              <span className="landing__preview-key">3</span>
              <span>{t('landing.previewOptC')}</span>
            </div>
            <div className="landing__preview-opt">
              <span className="landing__preview-key">4</span>
              <span>{t('landing.previewOptD')}</span>
            </div>
          </div>

          <div className="landing__preview-board">
            <span className="landing__preview-board-title">
              <Trophy size={14} /> {t('landing.previewScoreTitle')}
            </span>
            <div className="landing__preview-rows">
              <div className="landing__preview-row">
                <span>1. {t('landing.previewPlayer1')}</span>
                <strong>{t('landing.previewScore1')}</strong>
              </div>
              <div className="landing__preview-row">
                <span>2. {t('landing.previewPlayer2')}</span>
                <strong>{t('landing.previewScore2')}</strong>
              </div>
              <div className="landing__preview-row">
                <span>3. {t('landing.previewPlayer3')}</span>
                <strong>{t('landing.previewScore3')}</strong>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="how-it-works" ref={howRef} className="container landing__section">
        <div className="landing__section-head">
          <h2>{t('landing.howTitle')}</h2>
          <p className="text-muted">{t('landing.howSubtitle')}</p>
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

      <section id="features" ref={featuresRef} className="container landing__section">
        <div className="landing__section-head">
          <h2>{t('landing.featuresTitle')}</h2>
          <p className="text-muted">{t('landing.featuresSubtitle')}</p>
        </div>

        <div className="landing__features-grid">
          {FEATURES.map(({ icon: Icon, titleKey, descKey }) => (
            <article key={titleKey} className="card landing__feature-card">
              <span className="landing__feature-icon" aria-hidden="true">
                <Icon size={20} />
              </span>
              <h4>{t(titleKey)}</h4>
              <p className="text-muted">{t(descKey)}</p>
            </article>
          ))}
        </div>
      </section>

      <section id="modes" ref={modesRef} className="container landing__section">
        <div className="landing__section-head">
          <h2>{t('landing.modesTitle')}</h2>
        </div>

        <div className="landing__modes-grid">
          <article className="card landing__mode-card">
            <Badge variant="primary">{t('landing.modes.multiBadge')}</Badge>
            <h3>{t('landing.modes.multiTitle')}</h3>
            <p className="text-muted">{t('landing.modes.multiDesc')}</p>
            <ul className="landing__mode-list">
              <li>
                <CheckCircle2 size={16} aria-hidden="true" />
                <span>{t('landing.modes.multiPoint1')}</span>
              </li>
              <li>
                <CheckCircle2 size={16} aria-hidden="true" />
                <span>{t('landing.modes.multiPoint2')}</span>
              </li>
              <li>
                <CheckCircle2 size={16} aria-hidden="true" />
                <span>{t('landing.modes.multiPoint3')}</span>
              </li>
            </ul>
          </article>

          <article className="card landing__mode-card">
            <Badge variant="secondary">{t('landing.modes.soloBadge')}</Badge>
            <h3>{t('landing.modes.soloTitle')}</h3>
            <p className="text-muted">{t('landing.modes.soloDesc')}</p>
            <ul className="landing__mode-list">
              <li>
                <CheckCircle2 size={16} aria-hidden="true" />
                <span>{t('landing.modes.soloPoint1')}</span>
              </li>
              <li>
                <CheckCircle2 size={16} aria-hidden="true" />
                <span>{t('landing.modes.soloPoint2')}</span>
              </li>
              <li>
                <CheckCircle2 size={16} aria-hidden="true" />
                <span>{t('landing.modes.soloPoint3')}</span>
              </li>
            </ul>
          </article>
        </div>
      </section>

      <section id="faq" ref={faqRef} className="container container--narrow landing__section">
        <div className="landing__section-head">
          <h2>{t('landing.faqTitle')}</h2>
        </div>
        <Accordion items={FAQ_ITEMS} />
      </section>

      <section ref={ctaRef} className="container landing__section">
        <div className="card landing__cta-banner">
          <div className="landing__cta-text">
            <h2>{t('landing.ctaBannerTitle')}</h2>
            <p className="text-muted">{t('landing.ctaBannerSubtitle')}</p>
          </div>
          <Link to={ROUTES.SIGNUP} className="btn btn--primary btn--lg">
            <span>{t('landing.ctaPrimary')}</span>
            <ArrowRight size={18} aria-hidden="true" />
          </Link>
        </div>
      </section>

      <footer className="container landing__footer">
        <div className="landing__footer-links">
          <Link to={ROUTES.LEGAL_PRIVACY}>{t('landing.footer.privacy')}</Link>
          <Link to={ROUTES.LEGAL_TERMS}>{t('landing.footer.terms')}</Link>
          <Link to={ROUTES.LEGAL_COOKIES}>{t('landing.footer.cookies')}</Link>
        </div>
        <p className="text-muted">{t('landing.footer.copyright')}</p>
      </footer>
    </main>
  );
}
