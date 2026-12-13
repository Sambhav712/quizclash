import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Trophy, UserPlus } from 'lucide-react';
import { socialApi } from '../services/socialApi.js';
import { usePublicConfig } from '../hooks/usePublicConfig.js';
import { ROUTES } from '../constants/routes.constants.js';
import { t } from '../i18n/index.js';
import { PageHeader } from '../components/ui/PageHeader.jsx';
import { Tabs } from '../components/ui/Tabs.jsx';
import { Select } from '../components/ui/Input.jsx';
import { Card } from '../components/ui/Card.jsx';
import { Avatar } from '../components/ui/Avatar.jsx';
import { Badge } from '../components/ui/Badge.jsx';
import { EmptyState, ErrorState, Skeleton } from '../components/ui/Feedback.jsx';
import './LeaderboardPage.css';

export default function LeaderboardPage() {
  const { data: config } = usePublicConfig();
  const [period, setPeriod] = useState('global');
  const [topic, setTopic] = useState('');

  const topics = config?.topics || [];

  const { data, isLoading, error } = useQuery({
    queryKey: ['social-leaderboard', period, topic],
    queryFn: () => socialApi.getLeaderboard({ period, topic }),
  });

  const entries = data?.entries || [];
  const friendCount = data?.friendCount ?? 0;

  return (
    <main className="container page-shell leaderboard-page">
      <PageHeader
        title={t('leaderboard.title')}
        subtitle={t('leaderboard.subtitle')}
        actions={
          <div className="leaderboard-page__actions">
            <Select
              id="leaderboard-topic"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              options={[
                { value: '', label: t('leaderboard.topicFilter') },
                ...topics.map((item) => ({ value: item.name, label: item.name })),
              ]}
            />
            <Link to={ROUTES.FRIENDS} className="btn btn--primary">
              <UserPlus size={16} aria-hidden="true" />
              <span>{t('leaderboard.addFriendsCta')}</span>
            </Link>
          </div>
        }
      />

      <div className="leaderboard-page__tabs">
        <Tabs
          label={t('leaderboard.title')}
          activeKey={period}
          onChange={setPeriod}
          items={[
            { key: 'global', label: t('leaderboard.tabGlobal') },
            { key: 'weekly', label: t('leaderboard.tabWeekly') },
          ]}
        />
      </div>

      {isLoading ? (
        <Skeleton className="leaderboard-page__skeleton" />
      ) : error ? (
        <ErrorState title={t('app.errorTitle')} message={error.message} />
      ) : friendCount === 0 && entries.length <= 1 ? (
        <EmptyState
          icon={<Trophy size={24} aria-hidden="true" />}
          title={t('leaderboard.emptyTitle')}
          description={t('leaderboard.emptyBody')}
          action={
            <Link to={ROUTES.FRIENDS} className="btn btn--primary">
              {t('leaderboard.addFriendsCta')}
            </Link>
          }
        />
      ) : (
        <Card className="stack-sm">
          <ul className="leaderboard-page__list">
            {entries.map((entry) => (
              <li
                key={entry.id}
                className={`leaderboard-page__row ${entry.isMe ? 'leaderboard-page__row--me' : ''}`.trim()}
              >
                <span className="leaderboard-page__rank">#{entry.rank}</span>
                <Avatar name={entry.username} color={entry.color} />
                <div className="leaderboard-page__user">
                  <div className="leaderboard-page__name-row">
                    <strong>{entry.username}</strong>
                    {entry.isMe ? <Badge variant="primary">{t('leaderboard.youBadge')}</Badge> : null}
                  </div>
                  <span className="text-muted">
                    {entry.played} played · {entry.accuracy}% {t('result.accuracy').toLowerCase()}
                  </span>
                </div>
                <strong className="leaderboard-page__score">
                  {entry.wins}{' '}
                  {period === 'weekly'
                    ? t('leaderboard.pointsLabel')
                    : t('leaderboard.winsLabel')}
                </strong>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </main>
  );
}
