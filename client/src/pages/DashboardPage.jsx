import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { roomApi } from '../services/roomApi.js';
import { useAuth } from '../hooks/useAuth.js';
import { usePublicConfig } from '../hooks/usePublicConfig.js';
import { buildGamePath, buildLobbyPath, ROUTES } from '../constants/routes.constants.js';
import { ROOM_STATUSES } from '../constants/game.constants.js';
import { isValidRoomCode } from '../utils/validators.js';
import { PlayerAvatar } from '../components/PlayerAvatar.jsx';
import { Loader } from '../components/Loader.jsx';
import { t } from '../i18n/index.js';
import './DashboardPage.css';

export default function DashboardPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { data: config, isLoading } = usePublicConfig();

  const topics = config?.topics || [];
  const difficulties = config?.difficulties || [];
  const questionCounts = config?.questionCountOptions?.length
    ? config.questionCountOptions
    : [3, 5, 10, 15];
  const soloEnabled = config?.featureFlags?.soloModeEnabled !== false;

  const [topic, setTopic] = useState('');
  const [difficulty, setDifficulty] = useState('');
  const [totalQuestions, setTotalQuestions] = useState(config?.defaultQuestionCount || 5);
  const [joinCode, setJoinCode] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!topic && topics.length > 0) setTopic(topics[0].name);
    if (!difficulty && difficulties.length > 0) setDifficulty(difficulties[0].key);
    if (config?.defaultQuestionCount) setTotalQuestions(config.defaultQuestionCount);
  }, [topics, difficulties, config, topic, difficulty]);

  const handleCreateRoom = async (e) => {
    e.preventDefault();
    setError('');
    if (!topic.trim() || !difficulty.trim()) return;
    setBusy(true);
    try {
      const data = await roomApi.create({
        topic: topic.trim(),
        difficulty: difficulty.trim(),
        totalQuestions: Number(totalQuestions),
      });
      navigate(buildLobbyPath(data.room.id));
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleJoinRoom = async (e) => {
    e.preventDefault();
    setError('');
    const normalized = joinCode.toUpperCase().trim();
    if (!isValidRoomCode(normalized)) {
      setError(t('dashboard.invalidCode'));
      return;
    }
    setBusy(true);
    try {
      const data = await roomApi.join(normalized);
      if (data.room.status === ROOM_STATUSES.LIVE) {
        navigate(buildGamePath(data.room.id));
      } else {
        navigate(buildLobbyPath(data.room.id));
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  if (isLoading) return <Loader label={t('app.loading')} />;

  const wins = user?.stats?.wins ?? 0;
  const played = user?.stats?.played ?? 0;
  const correct = user?.stats?.correct ?? 0;
  const wrong = user?.stats?.wrong ?? 0;
  const accuracy = correct + wrong > 0 ? Math.round((correct / (correct + wrong)) * 100) : 0;

  return (
    <main className="container page-shell">
      <section className="dashboard__hero card">
        <div className="dashboard__hero-user">
          <PlayerAvatar username={user?.username} color={user?.color} />
          <div className="stack-sm">
            <h1 className="dashboard__title">
              {t('dashboard.greeting')} {user?.username}
            </h1>
            <p className="text-muted">{t('dashboard.subtitle')}</p>
          </div>
        </div>

        <div className="dashboard__stats">
          <div className="dashboard__stat">
            <span className="dashboard__stat-value">{wins}</span>
            <span className="dashboard__stat-label">{t('dashboard.statWins')}</span>
          </div>
          <div className="dashboard__stat">
            <span className="dashboard__stat-value">{played}</span>
            <span className="dashboard__stat-label">{t('dashboard.statPlayed')}</span>
          </div>
          <div className="dashboard__stat">
            <span className="dashboard__stat-value">{correct}</span>
            <span className="dashboard__stat-label">{t('dashboard.statCorrect')}</span>
          </div>
          <div className="dashboard__stat">
            <span className="dashboard__stat-value">{accuracy}%</span>
            <span className="dashboard__stat-label">{t('dashboard.statAccuracy')}</span>
          </div>
        </div>
      </section>

      {config?.announcementText ? (
        <section className="card">
          <p>{config.announcementText}</p>
        </section>
      ) : null}

      {error ? (
        <p className="error-text" role="alert">
          {error}
        </p>
      ) : null}

      <div className="dashboard__grid">
        <section className="card stack-md dashboard__action-card">
          <div className="stack-sm">
            <h2 className="dashboard__card-title">{t('dashboard.createRoomTitle')}</h2>
            <p className="text-muted">{t('dashboard.createRoomSubtitle')}</p>
          </div>

          <form className="stack-md" onSubmit={handleCreateRoom}>
            <div className="field">
              <label htmlFor="room-topic" className="field__label">
                {t('dashboard.topic')}
              </label>
              {topics.length > 0 ? (
                <select
                  id="room-topic"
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
              ) : (
                <input
                  id="room-topic"
                  type="text"
                  className="field__input"
                  placeholder={t('dashboard.topicPlaceholder')}
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  required
                />
              )}
            </div>

            <div className="dashboard__form-row">
              <div className="field">
                <label htmlFor="room-difficulty" className="field__label">
                  {t('dashboard.difficulty')}
                </label>
                {difficulties.length > 0 ? (
                  <select
                    id="room-difficulty"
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
                ) : (
                  <input
                    id="room-difficulty"
                    type="text"
                    className="field__input"
                    placeholder={t('dashboard.difficultyPlaceholder')}
                    value={difficulty}
                    onChange={(e) => setDifficulty(e.target.value)}
                    required
                  />
                )}
              </div>

              <div className="field">
                <label htmlFor="room-count" className="field__label">
                  {t('dashboard.questions')}
                </label>
                <select
                  id="room-count"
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
            </div>

            <button type="submit" className="btn btn--primary" disabled={busy}>
              {busy ? t('dashboard.creating') : t('dashboard.createRoom')}
            </button>
          </form>
        </section>

        <div className="stack-md">
          <section className="card stack-md dashboard__action-card">
            <div className="stack-sm">
              <h2 className="dashboard__card-title">{t('dashboard.joinRoomTitle')}</h2>
              <p className="text-muted">{t('dashboard.joinRoomHint')}</p>
            </div>
            <form className="stack-md" onSubmit={handleJoinRoom}>
              <div className="field">
                <label htmlFor="join-code" className="field__label">
                  {t('dashboard.roomCode')}
                </label>
                <input
                  id="join-code"
                  type="text"
                  className="field__input dashboard__code-input"
                  value={joinCode}
                  onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                  maxLength={6}
                  required
                />
              </div>

              <button type="submit" className="btn btn--primary" disabled={busy}>
                {busy ? t('dashboard.joining') : t('dashboard.joinRoom')}
              </button>
            </form>
          </section>

          <div className="dashboard__quick-grid">
            {soloEnabled ? (
              <Link to={ROUTES.SOLO_SETUP} className="card dashboard__quick-card">
                <strong className="dashboard__quick-title">{t('dashboard.soloButton')}</strong>
                <span className="text-muted">{t('dashboard.soloDesc')}</span>
              </Link>
            ) : null}
            <Link to={ROUTES.WRONG_QUESTIONS} className="card dashboard__quick-card">
              <strong className="dashboard__quick-title">{t('dashboard.wrongButton')}</strong>
              <span className="text-muted">{t('dashboard.wrongDesc')}</span>
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
