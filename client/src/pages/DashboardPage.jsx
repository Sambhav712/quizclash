import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { BookOpen, CheckCircle2, Flame, Play, PlusCircle, Trophy, Users } from 'lucide-react';
import { roomApi } from '../services/roomApi.js';
import { wrongQuestionApi } from '../services/wrongQuestionApi.js';
import { socialApi } from '../services/socialApi.js';
import { useAuth } from '../hooks/useAuth.js';
import { usePublicConfig } from '../hooks/usePublicConfig.js';
import { useStaggerIn } from '../hooks/useGsapReveal.js';
import { buildGamePath, buildLobbyPath, ROUTES } from '../constants/routes.constants.js';
import { ROOM_STATUSES } from '../constants/game.constants.js';
import { isValidRoomCode } from '../utils/validators.js';
import { t } from '../i18n/index.js';
import { Avatar } from '../components/ui/Avatar.jsx';
import { Badge } from '../components/ui/Badge.jsx';
import { Button } from '../components/ui/Button.jsx';
import { Card, StatCard } from '../components/ui/Card.jsx';
import { ChartCard } from '../components/ui/ChartCard.jsx';
import { SegmentedControl } from '../components/ui/SegmentedControl.jsx';
import { Input, Select } from '../components/ui/Input.jsx';
import { EmptyState, Skeleton } from '../components/ui/Feedback.jsx';
import './DashboardPage.css';

const DEFAULT_COUNTS = [5, 10, 15, 20];

export default function DashboardPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { data: config, isLoading } = usePublicConfig();
  const statsGridRef = useStaggerIn('.qc-stat', { scroll: false });

  const { data: pendingMistakes = [] } = useQuery({
    queryKey: ['wrong-questions', 'pending'],
    queryFn: () => wrongQuestionApi.list('pending'),
  });

  const { data: friendLeaderboard } = useQuery({
    queryKey: ['social-leaderboard', 'global', ''],
    queryFn: () => socialApi.getLeaderboard({ period: 'global' }),
  });

  const topics = config?.topics || [];
  const difficulties = config?.difficulties || [];
  const soloEnabled = config?.featureFlags?.soloModeEnabled !== false;

  const [topic, setTopic] = useState('');
  const [difficulty, setDifficulty] = useState('medium');
  const [totalQuestions, setTotalQuestions] = useState(config?.defaultQuestionCount || 5);
  const [joinCode, setJoinCode] = useState('');
  const [chartRange, setChartRange] = useState('7d');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const initializedCountRef = useRef(false);

  useEffect(() => {
    if (!topic && topics.length > 0) setTopic(topics[0].name);
    if (difficulties.length > 0 && !difficulties.some((d) => d.key === difficulty)) {
      setDifficulty(difficulties[0].key);
    }
    if (!initializedCountRef.current && config?.defaultQuestionCount) {
      initializedCountRef.current = true;
      setTotalQuestions(config.defaultQuestionCount);
    }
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

  if (isLoading) {
    return (
      <main className="container page-shell">
        <Skeleton className="dashboard__skeleton-hero" />
        <Skeleton className="dashboard__skeleton-grid" />
      </main>
    );
  }

  const wins = user?.stats?.wins ?? 0;
  const played = user?.stats?.played ?? 0;
  const correct = user?.stats?.correct ?? 0;
  const wrong = user?.stats?.wrong ?? 0;
  const accuracy = correct + wrong > 0 ? Math.round((correct / (correct + wrong)) * 100) : 0;
  const myRankEntry = (friendLeaderboard?.entries || []).find((entry) => entry.isMe);

  return (
    <main className="container page-shell dashboard">
      <Card className="dashboard__hero">
        <div className="dashboard__hero-user">
          <Avatar name={user?.username} color={user?.color} size="lg" />
          <div className="stack-sm">
            <h2 className="dashboard__title">
              {t('dashboard.greeting')} {user?.username}
            </h2>
            <p className="text-muted">{t('dashboard.subtitle')}</p>
          </div>
        </div>
        {soloEnabled ? (
          <Link to={ROUTES.SOLO_SETUP} className="btn btn--primary">
            <Play size={16} aria-hidden="true" />
            <span>{t('dashboard.soloButton')}</span>
          </Link>
        ) : null}
      </Card>

      <section ref={statsGridRef} className="dashboard__stats-row">
        <StatCard
          label={t('dashboard.statPlayed')}
          value={played}
          icon={<Flame size={16} aria-hidden="true" />}
        />
        <StatCard
          label={t('dashboard.statWins')}
          value={wins}
          accent="secondary"
          icon={<Trophy size={16} aria-hidden="true" />}
        />
        <StatCard
          label={t('dashboard.statAccuracy')}
          value={accuracy}
          suffix="%"
          accent="success"
          icon={<CheckCircle2 size={16} aria-hidden="true" />}
        />
        <StatCard
          label={t('dashboard.rankSnapshotTitle')}
          value={myRankEntry ? `#${myRankEntry.rank}` : '—'}
          animate={false}
          icon={<Users size={16} aria-hidden="true" />}
        />
      </section>

      {config?.announcementText ? (
        <Card>
          <p>{config.announcementText}</p>
        </Card>
      ) : null}

      {error ? (
        <p className="error-text" role="alert">
          {error}
        </p>
      ) : null}

      <div className="dashboard__grid">
        <Card className="stack-md">
          <div className="stack-sm">
            <h4 className="dashboard__card-title">{t('dashboard.createRoomTitle')}</h4>
            <p className="text-muted">{t('dashboard.createRoomSubtitle')}</p>
          </div>

          <form className="stack-md" onSubmit={handleCreateRoom}>
            {topics.length > 0 ? (
              <Select
                id="room-topic"
                label={t('dashboard.topic')}
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                options={topics.map((item) => ({ value: item.name, label: item.name }))}
              />
            ) : (
              <Input
                id="room-topic"
                label={t('dashboard.topic')}
                placeholder={t('dashboard.topicPlaceholder')}
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                required
              />
            )}

            <div className="dashboard__form-row">
              {difficulties.length > 0 ? (
                <Select
                  id="room-difficulty"
                  label={t('dashboard.difficulty')}
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value)}
                  options={difficulties.map((d) => ({ value: d.key, label: d.label }))}
                />
              ) : (
                <Select
                  id="room-difficulty"
                  label={t('dashboard.difficulty')}
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value)}
                  options={[
                    { value: 'easy', label: 'Easy' },
                    { value: 'medium', label: 'Medium' },
                    { value: 'hard', label: 'Hard' },
                  ]}
                />
              )}

              <Input
                id="room-count"
                type="number"
                min={1}
                max={100}
                label={t('dashboard.questions')}
                value={totalQuestions}
                onChange={(e) =>
                  setTotalQuestions(Math.max(1, Math.min(100, Number(e.target.value) || 1)))
                }
                required
              />
            </div>

            <div className="dashboard__presets">
              {DEFAULT_COUNTS.map((count) => (
                <button
                  key={count}
                  type="button"
                  className={`dashboard__preset ${totalQuestions === count ? 'dashboard__preset--active' : ''}`.trim()}
                  onClick={() => setTotalQuestions(count)}
                >
                  {count}
                </button>
              ))}
            </div>

            <Button type="submit" loading={busy} iconLeft={<PlusCircle size={16} />}>
              {busy ? t('dashboard.creating') : t('dashboard.createRoom')}
            </Button>
          </form>
        </Card>

        <div className="stack-md">
          <Card className="stack-md">
            <div className="stack-sm">
              <h4 className="dashboard__card-title">{t('dashboard.joinRoomTitle')}</h4>
              <p className="text-muted">{t('dashboard.joinRoomHint')}</p>
            </div>
            <form className="stack-md" onSubmit={handleJoinRoom}>
              <Input
                id="join-code"
                label={t('dashboard.roomCode')}
                className="dashboard__code-input"
                value={joinCode}
                onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                maxLength={6}
                required
              />
              <Button type="submit" loading={busy}>
                {busy ? t('dashboard.joining') : t('dashboard.joinRoom')}
              </Button>
            </form>
          </Card>

          <Card className="stack-md">
            <div className="dashboard__section-head">
              <h4>{t('dashboard.mistakesPreviewTitle')}</h4>
              <Link to={ROUTES.WRONG_QUESTIONS} className="btn btn--secondary btn--sm">
                {t('wrong.practiceVariation')}
              </Link>
            </div>
            {pendingMistakes.length === 0 ? (
              <p className="text-muted">{t('dashboard.mistakesPreviewEmpty')}</p>
            ) : (
              <ul className="dashboard__mistakes-list">
                {pendingMistakes.slice(0, 3).map((item) => (
                  <li key={item.id} className="dashboard__mistake-row">
                    <span className="dashboard__mistake-text">{item.question?.text}</span>
                    <Badge variant="neutral">{item.question?.timeLimitSec || 30}s</Badge>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      </div>

      <ChartCard
        title={t('dashboard.recentGamesTitle')}
        actions={
          <SegmentedControl
            label={t('dashboard.recentGamesTitle')}
            value={chartRange}
            onChange={setChartRange}
            options={[
              { value: '7d', label: '7d' },
              { value: '30d', label: '30d' },
              { value: 'all', label: 'All' },
            ]}
          />
        }
      >
        <EmptyState
          icon={<BookOpen size={22} aria-hidden="true" />}
          title={t('dashboard.recentGamesTitle')}
          description={t('dashboard.recentGamesEmpty')}
        />
      </ChartCard>
    </main>
  );
}
