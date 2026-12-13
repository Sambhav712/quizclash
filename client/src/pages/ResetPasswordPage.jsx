import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { authApi } from '../services/authApi.js';
import { ROUTES } from '../constants/routes.constants.js';
import { t } from '../i18n/index.js';
import { AuthLayout } from '../layouts/AuthLayout.jsx';
import { Input, PasswordInput } from '../components/ui/Input.jsx';
import { Button } from '../components/ui/Button.jsx';
import './LoginPage.css';

export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const [token, setToken] = useState(searchParams.get('token') || '');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (password !== confirm) {
      setError(t('auth.passwordMismatch'));
      return;
    }
    setLoading(true);
    try {
      await authApi.resetPassword({ token: token.trim(), password });
      setDone(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <div className="auth-page__head">
        <h1 className="auth-page__title">{t('auth.resetTitle')}</h1>
        <p className="text-muted">{t('auth.resetSubtitle')}</p>
      </div>

      {done ? (
        <p className="auth-page__notice" role="status">
          {t('auth.passwordUpdated')}
        </p>
      ) : (
        <form className="stack-md" onSubmit={handleSubmit}>
          {!searchParams.get('token') ? (
            <Input
              id="reset-token"
              label={t('auth.verificationCode')}
              value={token}
              onChange={(e) => setToken(e.target.value)}
              required
            />
          ) : null}
          <PasswordInput
            id="reset-password"
            label={t('auth.password')}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            autoComplete="new-password"
          />
          <PasswordInput
            id="reset-confirm"
            label={t('auth.confirmPassword')}
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            required
            autoComplete="new-password"
          />
          {error ? (
            <p className="error-text" role="alert">
              {error}
            </p>
          ) : null}
          <Button type="submit" fullWidth loading={loading}>
            {t('auth.updatePassword')}
          </Button>
        </form>
      )}

      <p className="auth-page__footer text-muted">
        <Link to={ROUTES.LOGIN}>{t('auth.backToLogin')}</Link>
      </p>
    </AuthLayout>
  );
}
