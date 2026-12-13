import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ROUTES } from '../constants/routes.constants.js';
import { t } from '../i18n/index.js';
import { AuthLayout } from '../layouts/AuthLayout.jsx';
import { PasswordInput } from '../components/ui/Input.jsx';
import { Button } from '../components/ui/Button.jsx';
import './LoginPage.css';

export default function ResetPasswordPage() {
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    if (password !== confirm) {
      setError(t('auth.passwordMismatch'));
      return;
    }
    setDone(true);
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
          <Button type="submit" fullWidth>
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

