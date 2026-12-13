import { Link, NavLink } from 'react-router-dom';
import { LogOut, ShieldCheck, Zap } from 'lucide-react';
import { useAuth } from '../hooks/useAuth.js';
import { ROUTES } from '../constants/routes.constants.js';
import { ROLES } from '../constants/game.constants.js';
import { t } from '../i18n/index.js';
import { ThemeToggle } from './ui/ThemeToggle.jsx';
import { Avatar } from './ui/Avatar.jsx';
import './Navbar.css';

export function Navbar({ isDark, onToggleTheme }) {
  const { user, logout } = useAuth();
  const isAdmin = user?.role === ROLES.ADMIN;
  const isModerator = user?.role === ROLES.MODERATOR;

  return (
    <header className="navbar">
      <div className="container navbar__inner">
        <Link to={isAdmin ? ROUTES.ADMIN_ROOT : ROUTES.DASHBOARD} className="navbar__brand">
          <span className="navbar__logo" aria-hidden="true">
            <Zap size={18} />
          </span>
          <span>{t('app.brand')}</span>
        </Link>

        {user ? (
          <nav className="navbar__nav" aria-label={t('nav.dashboard')}>
            {isAdmin || isModerator ? (
              <NavLink to={ROUTES.ADMIN_ROOT} className="navbar__link">
                <ShieldCheck size={16} aria-hidden="true" />
                <span>{t('nav.admin')}</span>
              </NavLink>
            ) : null}
            <ThemeToggle isDark={isDark} onToggle={onToggleTheme} />
            <Link to={ROUTES.PROFILE} className="navbar__user">
              <Avatar name={user.username} color={user.color} size="sm" />
              <span className="navbar__username">{user.username}</span>
            </Link>
            <button
              type="button"
              className="btn btn--secondary btn--sm navbar__logout"
              onClick={logout}
            >
              <LogOut size={15} aria-hidden="true" />
              <span className="navbar__logout-label">{t('nav.logout')}</span>
            </button>
          </nav>
        ) : (
          <nav className="navbar__nav" aria-label={t('app.brand')}>
            <a href="/#how-it-works" className="navbar__link navbar__link--landing">
              {t('nav.howItWorks')}
            </a>
            <a href="/#features" className="navbar__link navbar__link--landing">
              {t('nav.features')}
            </a>
            <a href="/#modes" className="navbar__link navbar__link--landing">
              {t('nav.modes')}
            </a>
            <a href="/#faq" className="navbar__link navbar__link--landing">
              {t('nav.faq')}
            </a>
            <ThemeToggle isDark={isDark} onToggle={onToggleTheme} />
            <Link to={ROUTES.LOGIN} className="btn btn--secondary btn--sm">
              {t('nav.login')}
            </Link>
            <Link to={ROUTES.SIGNUP} className="btn btn--primary btn--sm">
              {t('nav.getStarted')}
            </Link>
          </nav>
        )}
      </div>
    </header>
  );
}
