import { useState } from 'react';
import { Award, CheckCircle2, Flame, ShieldAlert, ShieldCheck, Target, Trophy } from 'lucide-react';
import { useAuth } from '../hooks/useAuth.js';
import { authApi } from '../services/authApi.js';
import { useAuthStore } from '../store/authStore.js';
import { t } from '../i18n/index.js';
import { PageHeader } from '../components/ui/PageHeader.jsx';
import { Card, StatCard } from '../components/ui/Card.jsx';
import { Avatar } from '../components/ui/Avatar.jsx';
import { Badge } from '../components/ui/Badge.jsx';
import { BadgeCard } from '../components/ui/BadgeCard.jsx';
import { ProgressBar } from '../components/ui/Progress.jsx';
import { Tabs } from '../components/ui/Tabs.jsx';
import { Input, PasswordInput, Textarea } from '../components/ui/Input.jsx';
import { Toggle } from '../components/ui/Controls.jsx';
import { Button } from '../components/ui/Button.jsx';
import { ConfirmDialog } from '../components/ui/Modal.jsx';
import './ProfilePage.css';

const COLOR_SWATCHES = ['#0284c7', '#0d9488', '#15803d', '#ea580c', '#dc2626', '#1e293b'];

export default function ProfilePage({ isDark, onToggleTheme }) {
  const { user, logout } = useAuth();
  const setUser = useAuthStore((s) => s.setUser);
  const clearSession = useAuthStore((s) => s.clearSession);
  const [activeTab, setActiveTab] = useState('account');
  const [username, setUsername] = useState(user?.username || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [color, setColor] = useState(user?.color || COLOR_SWATCHES[0]);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [savedNotice, setSavedNotice] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [passwordBusy, setPasswordBusy] = useState(false);
  const [passwordError, setPasswordError] = useState('');
  const [passwordSaved, setPasswordSaved] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [showOnLeaderboard, setShowOnLeaderboard] = useState(true);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const wins = user?.stats?.wins ?? 0;
  const played = user?.stats?.played ?? 0;
  const correct = user?.stats?.correct ?? 0;
  const wrong = user?.stats?.wrong ?? 0;
  const accuracy = correct + wrong > 0 ? Math.round((correct / (correct + wrong)) * 100) : 0;
  const xp = correct * 10 + wins * 25 + played * 5;
  const level = Math.floor(xp / 100) + 1;
  const levelProgress = xp % 100;

  const totalAnswers = correct + wrong;
  const achievements = [
    {
      key: 'first-win',
      title: 'First Victory',
      description: 'Win your first live quiz match',
      unlocked: wins >= 1,
      progress: Math.min(100, wins * 100),
      icon: <Trophy size={18} aria-hidden="true" />,
    },
    {
      key: 'warm-up',
      title: 'Warm-Up',
      description: 'Complete 5 quiz matches',
      unlocked: played >= 5,
      progress: Math.min(100, Math.round((played / 5) * 100)),
      icon: <Flame size={18} aria-hidden="true" />,
    },
    {
      key: 'grinder',
      title: 'Quiz Grinder',
      description: 'Complete 25 quiz matches',
      unlocked: played >= 25,
      progress: Math.min(100, Math.round((played / 25) * 100)),
      icon: <ShieldCheck size={18} aria-hidden="true" />,
    },
    {
      key: 'sharp-shooter',
      title: 'Sharp Shooter',
      description: 'Reach 75%+ accuracy across 20 answers',
      unlocked: totalAnswers >= 20 && accuracy >= 75,
      progress: Math.min(
        100,
        Math.round((Math.min(totalAnswers, 20) / 20) * 50 + (Math.min(accuracy, 75) / 75) * 50)
      ),
      icon: <Target size={18} aria-hidden="true" />,
    },
    {
      key: 'century',
      title: 'Century Solver',
      description: 'Answer 100 questions correctly',
      unlocked: correct >= 100,
      progress: Math.min(100, Math.round((correct / 100) * 100)),
      icon: <CheckCircle2 size={18} aria-hidden="true" />,
    },
    {
      key: 'champion',
      title: 'Arena Champion',
      description: 'Win 10 quiz matches',
      unlocked: wins >= 10,
      progress: Math.min(100, Math.round((wins / 10) * 100)),
      icon: <Award size={18} aria-hidden="true" />,
    },
  ];

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaveError('');
    setSavedNotice(false);
    setSaving(true);
    try {
      const updated = await authApi.updateMe({
        username: username.trim(),
        bio: bio.trim(),
        color,
      });
      setUser?.(updated);
      setSavedNotice(true);
    } catch (err) {
      setSaveError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPasswordError('');
    setPasswordSaved(false);
    setPasswordBusy(true);
    try {
      await authApi.changePassword({ currentPassword, newPassword });
      setCurrentPassword('');
      setNewPassword('');
      setPasswordSaved(true);
    } catch (err) {
      setPasswordError(err.message);
    } finally {
      setPasswordBusy(false);
    }
  };

  const handleDeleteAccount = async () => {
    setDeleteOpen(false);
    setSaveError('');
    try {
      await authApi.deleteMe();
      clearSession();
    } catch (err) {
      setSaveError(err.message);
    }
  };

  return (
    <main className="container page-shell profile-page">
      <PageHeader title={t('profile.title')} subtitle={t('profile.subtitle')} />

      <Card className="profile-page__header-card">
        <div className="profile-page__identity">
          <Avatar name={username || user?.username} color={color} size="lg" />
          <div className="stack-sm">
            <div className="profile-page__name-row">
              <h3>{user?.username}</h3>
              <Badge variant="primary">Lv. {level}</Badge>
            </div>
            <span className="text-muted">{user?.email}</span>
          </div>
        </div>
        <div className="profile-page__xp">
          <div className="profile-page__xp-meta">
            <span>XP {xp}</span>
            <span>{levelProgress}%</span>
          </div>
          <ProgressBar value={levelProgress} label={`Level ${level}`} />
        </div>
      </Card>

      <section className="profile-page__stats">
        <StatCard label={t('dashboard.statPlayed')} value={played} icon={<Flame size={16} />} />
        <StatCard label={t('dashboard.statWins')} value={wins} icon={<Trophy size={16} />} />
        <StatCard
          label={t('dashboard.statAccuracy')}
          value={accuracy}
          suffix="%"
          accent="success"
          icon={<CheckCircle2 size={16} />}
        />
        <StatCard
          label={t('dashboard.statCorrect')}
          value={correct}
          accent="secondary"
          icon={<Award size={16} />}
        />
      </section>

      <div className="profile-page__grid">
        <Card className="stack-md">
          <Tabs
            label={t('profile.title')}
            activeKey={activeTab}
            onChange={setActiveTab}
            items={[
              { key: 'account', label: t('profile.accountTitle') },
              { key: 'appearance', label: t('profile.appearanceTitle') },
              { key: 'privacy', label: t('profile.privacyTitle') },
            ]}
          />

          {activeTab === 'account' ? (
            <>
            <form className="stack-md" onSubmit={handleSaveProfile}>
              <Input
                id="profile-username"
                label={t('auth.username')}
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                minLength={3}
                maxLength={24}
                required
              />

              <Textarea
                id="profile-bio"
                label={t('profile.bioLabel')}
                placeholder={t('profile.bioPlaceholder')}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                maxLength={160}
                rows={3}
              />

              <div className="stack-sm">
                <span className="field__label">{t('profile.colorLabel')}</span>
                <div className="profile-page__swatches">
                  {COLOR_SWATCHES.map((hex) => (
                    <button
                      key={hex}
                      type="button"
                      aria-label={hex}
                      className={`profile-page__swatch ${color === hex ? 'profile-page__swatch--active' : ''}`.trim()}
                      style={{ '--player-color': hex }}
                      onClick={() => setColor(hex)}
                    />
                  ))}
                </div>
              </div>

              {saveError ? (
                <p className="error-text" role="alert">
                  {saveError}
                </p>
              ) : null}
              {savedNotice ? (
                <p className="profile-page__notice" role="status">
                  {t('profile.savedNotice')}
                </p>
              ) : null}

              <div>
                <Button type="submit" loading={saving}>
                  {t('app.save')}
                </Button>
              </div>
            </form>

            <form className="stack-md profile-page__danger" onSubmit={handleChangePassword}>
              <h4>{t('profile.passwordSectionTitle')}</h4>
              <PasswordInput
                id="profile-current-password"
                label={t('profile.currentPassword')}
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                required
                autoComplete="current-password"
              />
              <PasswordInput
                id="profile-new-password"
                label={t('profile.newPassword')}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                minLength={8}
                required
                autoComplete="new-password"
              />
              {passwordError ? (
                <p className="error-text" role="alert">
                  {passwordError}
                </p>
              ) : null}
              {passwordSaved ? (
                <p className="profile-page__notice" role="status">
                  {t('profile.passwordChanged')}
                </p>
              ) : null}
              <div>
                <Button type="submit" variant="secondary" loading={passwordBusy}>
                  {t('profile.changePasswordBtn')}
                </Button>
              </div>
            </form>
            </>
          ) : null}

          {activeTab === 'appearance' ? (
            <div className="stack-md">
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
            </div>
          ) : null}

          {activeTab === 'privacy' ? (
            <div className="stack-md">
              <Toggle
                id="profile-lb-visibility"
                label={t('leaderboard.title')}
                hint={t('leaderboard.subtitle')}
                checked={showOnLeaderboard}
                onChange={setShowOnLeaderboard}
              />
              <div className="profile-page__danger">
                <h4>
                  <ShieldAlert size={16} aria-hidden="true" /> {t('profile.privacyTitle')}
                </h4>
                <Button variant="danger" onClick={() => setDeleteOpen(true)}>
                  {t('profile.deleteAccount')}
                </Button>
              </div>
            </div>
          ) : null}
        </Card>

        <Card className="stack-md">
          <h4>{t('profile.badgesTitle')}</h4>
          <div className="stack-sm">
            {achievements.map((item) => (
              <BadgeCard
                key={item.key}
                title={item.title}
                description={item.description}
                unlocked={item.unlocked}
                progress={item.progress}
                icon={item.icon}
              />
            ))}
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
        onConfirm={handleDeleteAccount}
      />
    </main>
  );
}
