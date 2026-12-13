import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { soloApi } from '../services/soloApi.js';
import { usePublicConfig } from '../hooks/usePublicConfig.js';
import { buildGamePath } from '../constants/routes.constants.js';
import { Loader } from '../components/Loader.jsx';
import { t } from '../i18n/index.js';
import './SoloSetupPage.css';

export default function SoloSetupPage() {
  const navigate = useNavigate();
  const { data: config, isLoading } = usePublicConfig();

  const topics = config?.topics || [];
  const difficulties = config?.difficulties || [];
  const questionCounts = config?.questionCountOptions || [];
  const soloEnabled = config?.featureFlags?.soloModeEnabled !== false;

  const [topic, setTopic] = useState('');
  const [difficulty, setDifficulty] = useState('');
  const [totalQuestions, setTotalQuestions] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!topic && topics.length > 0) setTopic(topics[0].name);
    if (!difficulty && difficulties.length > 0) setDifficulty(difficulties[0].key);
    if (!totalQuestions && questionCounts.length > 0) {
      setTotalQuestions(config?.defaultQuestionCount || questionCounts[0]);
    }
  }, [topics, difficulties, questionCounts, config, topic, difficulty, totalQuestions]);

  if (isLoading) return <Loader label={t('app.loading')} />;

  const handleStart = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await soloApi.start({ topic, difficulty, totalQuestions });
      navigate(buildGamePath(data.roomId));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="container page-shell">
      <section className="card solo-setup__card">
        <h1>{t('solo.title')}</h1>
        <p className="text-muted">{t('solo.subtitle')}</p>

        {!soloEnabled ? (
          <p className="error-text">{t('solo.disabled')}</p>
        ) : topics.length === 0 || difficulties.length === 0 ? (
          <p className="text-muted">{t('dashboard.emptyConfig')}</p>
        ) : (
          <form className="stack-md" onSubmit={handleStart}>
            <div className="field">
              <label htmlFor="solo-topic" className="field__label">
                {t('dashboard.topic')}
              </label>
              <select
                id="solo-topic"
                className="field__input"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
              >
                {topics.map((item) => (
                  <option key={item.id} value={item.name}>
                    {item.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <label htmlFor="solo-difficulty" className="field__label">
                {t('dashboard.difficulty')}
              </label>
              <select
                id="solo-difficulty"
                className="field__input"
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value)}
              >
                {difficulties.map((d) => (
                  <option key={d.key} value={d.key}>
                    {d.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <label htmlFor="solo-count" className="field__label">
                {t('dashboard.questions')}
              </label>
              <select
                id="solo-count"
                className="field__input"
                value={totalQuestions}
                onChange={(e) => setTotalQuestions(Number(e.target.value))}
              >
                {questionCounts.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            {error ? (
              <p className="error-text" role="alert">
                {error}
              </p>
            ) : null}

            <button type="submit" className="btn btn--primary" disabled={loading}>
              {loading ? t('solo.starting') : t('solo.start')}
            </button>
          </form>
        )}
      </section>
    </main>
  );
}
