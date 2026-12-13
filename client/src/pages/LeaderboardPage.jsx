import { useState } from 'react';
import { Trophy } from 'lucide-react';
import { usePublicConfig } from '../hooks/usePublicConfig.js';
import { t } from '../i18n/index.js';
import { PageHeader } from '../components/ui/PageHeader.jsx';
import { Tabs } from '../components/ui/Tabs.jsx';
import { Select } from '../components/ui/Input.jsx';
import { EmptyState } from '../components/ui/Feedback.jsx';
import './LeaderboardPage.css';

export default function LeaderboardPage() {
  const { data: config } = usePublicConfig();
  const [period, setPeriod] = useState('global');
  const [topic, setTopic] = useState('');

  const topics = config?.topics || [];

  return (
    <main className="container page-shell leaderboard-page">
      <PageHeader
        title={t('leaderboard.title')}
        subtitle={t('leaderboard.subtitle')}
        actions={
          <Select
            id="leaderboard-topic"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            options={[
              { value: '', label: t('leaderboard.topicFilter') },
              ...topics.map((item) => ({ value: item.name, label: item.name })),
            ]}
          />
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

      <EmptyState
        icon={<Trophy size={24} aria-hidden="true" />}
        title={t('leaderboard.emptyTitle')}
        description={t('leaderboard.emptyBody')}
      />
    </main>
  );
}

