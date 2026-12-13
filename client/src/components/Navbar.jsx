import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.js';
import { ROUTES } from '../constants/routes.constants.js';
import { ROLES } from '../constants/game.constants.js';
import { t } from '../i18n/index.js';
import './Navbar.css';

export function Navbar() {
  const { user, logout } = useAuth();
  const isAdmin = user?.role === ROLES.ADMIN;
  const isModerator = user?.role === ROLES.MODERATOR;

  return (
    <header className="navbar">
      <div className="container navbar__inner">
        <Link to={isAdmin ? ROUTES.ADMIN_ROOT : ROUTES.DASHBOARD} className="navbar__brand">
          {t('app.brand')}
        </Link>
        {user ? (
          <nav className="navbar__nav" aria-label={t('nav.dashboard')}>
            {isAdmin ? (
              <Link to={ROUTES.ADMIN_ROOT} className="navbar__link">
                {t('nav.admin')}
              </Link>
            ) : (
              <>
                <Link to={ROUTES.DASHBOARD} className="navbar__link">
                  {t('nav.dashboard')}
                </Link>
                <Link to={ROUTES.SOLO_SETUP} className="navbar__link">
                  {t('nav.solo')}
                </Link>
                <Link to={ROUTES.WRONG_QUESTIONS} className="navbar__link">
                  {t('nav.wrongList')}
                </Link>
                {isModerator ? (
                  <Link to={ROUTES.ADMIN_ROOT} className="navbar__link">
                    {t('nav.admin')}
                  </Link>
                ) : null}
              </>
            )}
            <span
              className="navbar__user"
              style={{ '--player-color': user.color || 'var(--color-primary)' }}
            >
              {user.username}
            </span>
            <button type="button" className="btn btn--secondary navbar__logout" onClick={logout}>
              {t('nav.logout')}
            </button>
          </nav>
        ) : (
          <nav className="navbar__nav" aria-label={t('app.brand')}>
            <Link to={ROUTES.LOGIN} className="btn btn--secondary navbar__logout">
              {t('nav.login')}
            </Link>
            <Link to={ROUTES.SIGNUP} className="btn btn--primary navbar__logout">
              {t('nav.getStarted')}
            </Link>
          </nav>
        )}
      </div>
    </header>
  );
}
