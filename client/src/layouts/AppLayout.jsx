import { NavLink } from 'react-router-dom';
import { BookOpen, Home, Play, Trophy, User, Users } from 'lucide-react';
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
              <span>{t(labelKey)}</span>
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
            <Icon size={18} aria-hidden="true" />
            <span>{t(labelKey)}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
}

