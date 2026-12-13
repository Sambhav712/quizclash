import { useState } from 'react';
import { Award, CheckCircle2, Flame, ShieldAlert, Trophy } from 'lucide-react';
import { useAuth } from '../hooks/useAuth.js';
import { t } from '../i18n/index.js';
import { PageHeader } from '../components/ui/PageHeader.jsx';
import { Card, StatCard } from '../components/ui/Card.jsx';
import { Avatar } from '../components/ui/Avatar.jsx';
import { Toggle } from '../components/ui/Controls.jsx';
import { Button } from '../components/ui/Button.jsx';
import { ConfirmDialog } from '../components/ui/Modal.jsx';
import { EmptyState } from '../components/ui/Feedback.jsx';
import './ProfilePage.css';

export default function ProfilePage({ isDark, onToggleTheme }) {
  const { user, logout } = useAuth();
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const wins = user?.stats?.wins ?? 0;
  const played = user?.stats?.played ?? 0;
  const correct = user?.stats?.correct ?? 0;
  const wrong = user?.stats?.wrong ?? 0;
  const accuracy = correct + wrong > 0 ? Math.round((correct / (correct + wrong)) * 100) : 0;

  return (
    <main className="container page-shell profile-page">
      <PageHeader
        title={t('profile.title')}
        subtitle={t('profile.subtitle')}
      />

      <div className="profile-page__grid">
        <Card className="stack-md">
          <div className="profile-page__identity">
            <Avatar name={user?.username} color={user?.color} size="lg" />
            <div className="stack-sm">
              <h3>{user?.username}</h3>
              <span className="text-muted">{user?.email}</span>
            </div>
          </div>

          <div className="profile-page__stats">
            <StatCard label={t('dashboard.statWins')} value={wins} icon={<Trophy size={16} />} />
            <StatCard label={t('dashboard.statPlayed')} value={played} icon={<Flame size={16} />} />
            <StatCard
              label={t('dashboard.statAccuracy')}
              value={accuracy}
              suffix="%"
              accent="success"
              icon={<CheckCircle2 size={16} />}
            />
          </div>
        </Card>

        <Card className="stack-md">
          <h3>{t('profile.appearanceTitle')}</h3>
          <Toggle
            id="profile-theme-toggle"
            label={t('profile.themeLabel')}
            hint={isDark ? t('app.themeToLight') : t('app.themeToDark')}
            checked={isDark}
            onChange={onToggleTheme}
          />
          <Toggle
            id="profile-sound-toggle"
            label={t('profile.soundLabel')}
            hint={t('profile.soundHint')}
            checked={soundEnabled}
            onChange={setSoundEnabled}
          />
        </Card>

        <Card className="stack-md">
          <h3>{t('profile.badgesTitle')}</h3>
          <EmptyState
            icon={<Award size={22} aria-hidden="true" />}
            title={t('profile.badgesTitle')}
            description={t('profile.badgesEmpty')}
          />
        </Card>

        <Card className="stack-md profile-page__danger">
          <h3>
            <ShieldAlert size={18} aria-hidden="true" /> {t('profile.privacyTitle')}
          </h3>
          <div>
            <Button variant="danger" onClick={() => setDeleteOpen(true)}>
              {t('profile.deleteAccount')}
            </Button>
          </div>
        </Card>
      </div>

      <ConfirmDialog
        open={deleteOpen}
        danger
        title={t('profile.deleteConfirmTitle')}
        message={t('profile.deleteConfirmBody')}
        confirmLabel={t('profile.deleteAccount')}
        onCancel={() => setDeleteOpen(false)}
        onConfirm={() => {
          setDeleteOpen(false);
          logout();
        }}
      />
    </main>
  );
}

