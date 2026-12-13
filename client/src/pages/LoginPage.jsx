import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { authApi } from '../services/authApi.js';
import { useAuthStore } from '../store/authStore.js';
import { ROUTES } from '../constants/routes.constants.js';
import { ROLES } from '../constants/game.constants.js';
import { t } from '../i18n/index.js';
import './LoginPage.css';

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const setSession = useAuthStore((s) => s.setSession);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const redirectTo = location.state?.from || ROUTES.DASHBOARD;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await authApi.login({ username, password });
      setSession(data.user, data.accessToken);
      const target =
        data.user?.role === ROLES.ADMIN ? ROUTES.ADMIN_ROOT : redirectTo;
      navigate(target, { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="container auth-page">
      <section className="card auth-page__card">
        <div className="auth-page__badge">{t('app.brand')}</div>
        <h1 className="auth-page__title">{t('auth.loginTitle')}</h1>
        <p className="text-muted">{t('auth.loginSubtitle')}</p>

        <form className="stack-md auth-page__form" onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="login-username" className="field__label">
              {t('auth.username')}
            </label>
            <input
              id="login-username"
              type="text"
              className="field__input"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              autoComplete="username"
            />
          </div>

          <div className="field">
            <label htmlFor="login-password" className="field__label">
              {t('auth.password')}
            </label>
            <input
              id="login-password"
              type="password"
              className="field__input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="current-password"
            />
          </div>

          {error ? (
            <p className="error-text" role="alert">
              {error}
            </p>
          ) : null}

          <button type="submit" className="btn btn--primary" disabled={loading}>
            {loading ? t('auth.signingIn') : t('auth.signIn')}
          </button>
        </form>

        <p className="auth-page__footer text-muted">
          {t('auth.noAccount')} <Link to={ROUTES.SIGNUP}>{t('auth.createAccount')}</Link>
        </p>
      </section>
    </main>
  );
}
