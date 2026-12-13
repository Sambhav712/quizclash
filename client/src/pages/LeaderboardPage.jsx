import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Trophy, UserPlus } from 'lucide-react';
import { socialApi } from '../services/socialApi.js';
import { usePublicConfig } from '../hooks/usePublicConfig.js';
import { buildPublicProfilePath, ROUTES } from '../constants/routes.constants.js';
import { t } from '../i18n/index.js';
import { PageHeader } from '../components/ui/PageHeader.jsx';
import { Tabs } from '../components/ui/Tabs.jsx';
import { FilterBar } from '../components/ui/FilterBar.jsx';
import { SearchBar } from '../components/ui/SearchBar.jsx';
import { Select } from '../components/ui/Input.jsx';
import { Card } from '../components/ui/Card.jsx';
import { Podium } from '../components/ui/Podium.jsx';
import { DataTable } from '../components/ui/DataDisplay.jsx';
import { Avatar } from '../components/ui/Avatar.jsx';
import { Badge } from '../components/ui/Badge.jsx';
import { Button } from '../components/ui/Button.jsx';
import { EmptyState, ErrorState, Skeleton } from '../components/ui/Feedback.jsx';
import './LeaderboardPage.css';

export default function LeaderboardPage() {
  const { data: config } = usePublicConfig();
  const [period, setPeriod] = useState('global');
  const [topic, setTopic] = useState('');
  const [search, setSearch] = useState('');

  const topics = config?.topics || [];

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['social-leaderboard', period, topic],
    queryFn: () => socialApi.getLeaderboard({ period, topic }),
  });

  const entries = data?.entries || [];
  const friendCount = data?.friendCount ?? 0;

  const filteredEntries = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return entries;
    return entries.filter((entry) => entry.username.toLowerCase().includes(q));
  }, [entries, search]);

  const myEntry = entries.find((e) => e.isMe);

  const columns = [
    { key: 'rank', label: '#', sortable: true, render: (row) => `#${row.rank}` },
    {
      key: 'username',
      label: t('auth.username'),
      sortable: true,
      render: (row) => (
        <div className="leaderboard-page__table-user">
          <Avatar name={row.username} color={row.color} size="sm" />
          <Link to={buildPublicProfilePath(row.username)}>
            <strong>{row.username}</strong>
          </Link>
          {row.isMe ? <Badge variant="primary">{t('leaderboard.youBadge')}</Badge> : null}
        </div>
      ),
    },
    { key: 'played', label: t('dashboard.statPlayed'), sortable: true },
    {
      key: 'accuracy',
      label: t('result.accuracy'),
      sortable: true,
      render: (row) => `${row.accuracy}%`,
    },
    {
      key: 'wins',
      label: period === 'weekly' ? t('leaderboard.pointsLabel') : t('leaderboard.winsLabel'),
      sortable: true,
    },
  ];

  return (
    <main className="container page-shell leaderboard-page">
      <PageHeader
        title={t('leaderboard.title')}
        subtitle={t('leaderboard.subtitle')}
        actions={
          <Link to={ROUTES.FRIENDS} className="btn btn--primary">
            <UserPlus size={16} aria-hidden="true" />
            <span>{t('leaderboard.addFriendsCta')}</span>
          </Link>
        }
      />

      <FilterBar>
        <Tabs
          label={t('leaderboard.title')}
          activeKey={period}
          onChange={setPeriod}
          items={[
            { key: 'global', label: t('leaderboard.tabGlobal') },
            { key: 'weekly', label: t('leaderboard.tabWeekly') },
          ]}
        />
        <SearchBar
          id="leaderboard-search"
          value={search}
          onChange={setSearch}
          placeholder={t('friends.searchPlaceholder')}
        />
        <Select
          id="leaderboard-topic"
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          options={[
            { value: '', label: t('leaderboard.topicFilter') },
            ...topics.map((item) => ({ value: item.name, label: item.name })),
          ]}
        />
      </FilterBar>

      {isLoading ? (
        <Skeleton className="leaderboard-page__skeleton" />
      ) : error ? (
        <ErrorState
          title={t('app.errorTitle')}
          message={error.message}
          action={
            <Button variant="secondary" onClick={() => refetch()}>
              {t('app.retry')}
            </Button>
          }
        />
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
      ) : filteredEntries.length === 0 ? (
        <EmptyState
          icon={<Trophy size={24} aria-hidden="true" />}
          title={t('app.noResults')}
          description={t('friends.emptySearch')}
        />
      ) : (
        <>
          <Podium
            entries={filteredEntries.slice(0, 3)}
            scoreSuffix={` ${period === 'weekly' ? t('leaderboard.pointsLabel') : t('leaderboard.winsLabel')}`}
          />

          {myEntry ? (
            <Card className="leaderboard-page__pinned">
              <span>
                #{myEntry.rank} · <strong>{myEntry.username}</strong> ({t('leaderboard.youBadge')})
              </span>
              <strong>
                {myEntry.wins}{' '}
                {period === 'weekly' ? t('leaderboard.pointsLabel') : t('leaderboard.winsLabel')} ·{' '}
                {myEntry.accuracy}%
              </strong>
            </Card>
          ) : null}

          <Card className="leaderboard-page__table-card">
            <DataTable columns={columns} rows={filteredEntries} />
          </Card>

          <ul className="leaderboard-page__mobile-list">
            {filteredEntries.map((entry) => (
              <li
                key={entry.id}
                className={`leaderboard-page__row ${entry.isMe ? 'leaderboard-page__row--me' : ''}`.trim()}
              >
                <span className="leaderboard-page__rank">#{entry.rank}</span>
                <Avatar name={entry.username} color={entry.color} size="sm" />
                <div className="leaderboard-page__user">
                  <div className="leaderboard-page__name-row">
                    <strong>{entry.username}</strong>
                    {entry.isMe ? <Badge variant="primary">{t('leaderboard.youBadge')}</Badge> : null}
                  </div>
                  <span className="text-muted">
                    {entry.played} played · {entry.accuracy}%
                  </span>
                </div>
                <strong className="leaderboard-page__score">{entry.wins}</strong>
              </li>
            ))}
          </ul>
        </>
      )}
    </main>
  );
}
