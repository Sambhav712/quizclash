import { NavLink } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { BookOpen, Home, Play, Trophy, User, Users } from 'lucide-react';
import { socialApi } from '../services/socialApi.js';
import { useAuth } from '../hooks/useAuth.js';
import { ROUTES } from '../constants/routes.constants.js';
import { t } from '../i18n/index.js';
import { Avatar } from '../components/ui/Avatar.jsx';
import { ProgressBar } from '../components/ui/Progress.jsx';
import './AppLayout.css';

const NAV_GROUPS = [
  {
    id: 'play',
    label: 'Play',
    items: [
      { to: ROUTES.DASHBOARD, labelKey: 'nav.dashboard', icon: Home, end: true },
      { to: ROUTES.SOLO_SETUP, labelKey: 'nav.solo', icon: Play },
      { to: ROUTES.WRONG_QUESTIONS, labelKey: 'nav.wrongList', icon: BookOpen },
    ],
  },
  {
    id: 'community',
    label: 'Community',
    items: [
      { to: ROUTES.FRIENDS, labelKey: 'nav.friends', icon: Users },
      { to: ROUTES.LEADERBOARD, labelKey: 'nav.leaderboard', icon: Trophy },
    ],
  },
  {
    id: 'account',
    label: 'Account',
    items: [{ to: ROUTES.PROFILE, labelKey: 'nav.profile', icon: User }],
  },
];

const FLAT_NAV_ITEMS = NAV_GROUPS.flatMap((group) => group.items);

export function AppLayout({ children }) {
  const { user } = useAuth();

  const { data: friendsOverview } = useQuery({
    queryKey: ['social-friends'],
    queryFn: socialApi.getFriends,
    refetchInterval: 30_000,
    staleTime: 10_000,
  });

  const { data: roomInvites = [] } = useQuery({
    queryKey: ['social-room-invites'],
    queryFn: socialApi.getRoomInvites,
    refetchInterval: 15_000,
    staleTime: 10_000,
  });

  const pendingCount = friendsOverview?.incomingRequests?.length ?? 0;
  const inviteCount = Array.isArray(roomInvites) ? roomInvites.length : 0;

  const wins = user?.stats?.wins ?? 0;
  const played = user?.stats?.played ?? 0;
  const correct = user?.stats?.correct ?? 0;
  const xp = correct * 10 + wins * 25 + played * 5;
  const level = Math.floor(xp / 100) + 1;
  const levelProgress = xp % 100;

  return (
    <div className="app-layout">
      <aside className="app-layout__sidebar" aria-label={t('nav.menu')}>
        <nav className="app-layout__nav">
          {NAV_GROUPS.map((group) => (
            <div key={group.id} className="app-layout__group">
              <span className="app-layout__group-label">{group.label}</span>
              {group.items.map(({ to, labelKey, icon: Icon, end }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={end}
                  className={({ isActive }) =>
                    `app-layout__link ${isActive ? 'app-layout__link--active' : ''}`.trim()
                  }
                >
                  <Icon size={17} aria-hidden="true" />
                  <span className="app-layout__link-label">{t(labelKey)}</span>
                  {to === ROUTES.FRIENDS && pendingCount > 0 ? (
                    <span className="app-layout__badge" aria-label={`${pendingCount} pending`}>
                      {pendingCount > 9 ? '9+' : pendingCount}
                    </span>
                  ) : null}
                  {to === ROUTES.DASHBOARD && inviteCount > 0 ? (
                    <span className="app-layout__badge" aria-label={`${inviteCount} invites`}>
                      {inviteCount > 9 ? '9+' : inviteCount}
                    </span>
                  ) : null}
                </NavLink>
              ))}
            </div>
          ))}
        </nav>

        {user ? (
          <NavLink to={ROUTES.PROFILE} className="app-layout__profile-card">
            <div className="app-layout__profile-top">
              <Avatar name={user.username} color={user.color} size="sm" />
              <div className="app-layout__profile-meta">
                <strong>{user.username}</strong>
                <span>
                  Lv. {level} · {wins} wins
                </span>
              </div>
            </div>
            <ProgressBar value={levelProgress} label={`Level ${level}`} />
          </NavLink>
        ) : null}
      </aside>

      <div className="app-layout__content">{children}</div>

      <nav className="app-layout__bottom-bar" aria-label={t('nav.menu')}>
        {FLAT_NAV_ITEMS.map(({ to, labelKey, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `app-layout__bottom-link ${isActive ? 'app-layout__bottom-link--active' : ''}`.trim()
            }
          >
            <span className="app-layout__bottom-icon">
              <Icon size={18} aria-hidden="true" />
              {to === ROUTES.FRIENDS && pendingCount > 0 ? (
                <span className="app-layout__bottom-badge">
                  {pendingCount > 9 ? '9+' : pendingCount}
                </span>
              ) : null}
              {to === ROUTES.DASHBOARD && inviteCount > 0 ? (
                <span className="app-layout__bottom-badge">
                  {inviteCount > 9 ? '9+' : inviteCount}
                </span>
              ) : null}
            </span>
            <span>{t(labelKey)}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
