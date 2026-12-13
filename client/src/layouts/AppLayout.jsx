import { NavLink } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { BookOpen, Home, Play, Trophy, User, Users } from 'lucide-react';
import { socialApi } from '../services/socialApi.js';
import { ROUTES } from '../constants/routes.constants.js';
import { t } from '../i18n/index.js';
import './AppLayout.css';

const APP_NAV_ITEMS = [
  { to: ROUTES.DASHBOARD, labelKey: 'nav.dashboard', icon: Home, end: true },
  { to: ROUTES.SOLO_SETUP, labelKey: 'nav.solo', icon: Play },
  { to: ROUTES.WRONG_QUESTIONS, labelKey: 'nav.wrongList', icon: BookOpen },
  { to: ROUTES.FRIENDS, labelKey: 'nav.friends', icon: Users },
  { to: ROUTES.LEADERBOARD, labelKey: 'nav.leaderboard', icon: Trophy },
  { to: ROUTES.PROFILE, labelKey: 'nav.profile', icon: User },
];

export function AppLayout({ children }) {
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

  return (
    <div className="app-layout">
      <aside className="app-layout__sidebar" aria-label={t('nav.menu')}>
        <nav className="app-layout__nav">
          {APP_NAV_ITEMS.map(({ to, labelKey, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `app-layout__link ${isActive ? 'app-layout__link--active' : ''}`.trim()
              }
            >
              <Icon size={18} aria-hidden="true" />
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
        </nav>
      </aside>

      <div className="app-layout__content">{children}</div>

      <nav className="app-layout__bottom-bar" aria-label={t('nav.menu')}>
        {APP_NAV_ITEMS.map(({ to, labelKey, icon: Icon, end }) => (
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

