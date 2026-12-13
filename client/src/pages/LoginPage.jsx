import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { authApi } from '../services/authApi.js';
import { useAuthStore } from '../store/authStore.js';
import { ROUTES } from '../constants/routes.constants.js';
import { ROLES } from '../constants/game.constants.js';
import { t } from '../i18n/index.js';
import { AuthLayout } from '../layouts/AuthLayout.jsx';
import { Input, PasswordInput } from '../components/ui/Input.jsx';
import { Button } from '../components/ui/Button.jsx';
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
      setSession(data.user, data.accessToken, data.refreshToken);
      const target = data.user?.role === ROLES.ADMIN ? ROUTES.ADMIN_ROOT : redirectTo;
      navigate(target, { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <div className="auth-page__head">
        <h1 className="auth-page__title">{t('auth.loginTitle')}</h1>
        <p className="text-muted">{t('auth.loginSubtitle')}</p>
      </div>

      <form className="stack-md" onSubmit={handleSubmit}>
        <Input
          id="login-username"
          label={t('auth.identifier')}
          placeholder={t('auth.identifierPlaceholder')}
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          required
          autoComplete="username"
        />

        <PasswordInput
          id="login-password"
          label={t('auth.password')}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          autoComplete="current-password"
        />

        <div className="auth-page__row">
          <Link to={ROUTES.FORGOT_PASSWORD} className="auth-page__link">
            {t('auth.forgotLink')}
          </Link>
        </div>

        {error ? (
          <p className="error-text" role="alert">
            {error}
          </p>
        ) : null}

        <Button type="submit" fullWidth loading={loading}>
          {loading ? t('auth.signingIn') : t('auth.signIn')}
        </Button>
      </form>

      <p className="auth-page__footer text-muted">
        {t('auth.noAccount')} <Link to={ROUTES.SIGNUP}>{t('auth.createAccount')}</Link>
      </p>
    </AuthLayout>
  );
}
