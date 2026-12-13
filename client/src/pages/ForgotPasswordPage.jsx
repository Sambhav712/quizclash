import { useState } from 'react';
import { Link } from 'react-router-dom';
import { authApi } from '../services/authApi.js';
import { ROUTES } from '../constants/routes.constants.js';
import { t } from '../i18n/index.js';
import { AuthLayout } from '../layouts/AuthLayout.jsx';
import { Input } from '../components/ui/Input.jsx';
import { Button } from '../components/ui/Button.jsx';
import './LoginPage.css';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setError('');
    setLoading(true);
    try {
      await authApi.forgotPassword(email.trim());
      setSubmitted(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <div className="auth-page__head">
        <h1 className="auth-page__title">{t('auth.forgotTitle')}</h1>
        <p className="text-muted">{t('auth.forgotSubtitle')}</p>
      </div>

      {submitted ? (
        <p className="auth-page__notice" role="status">
          {t('auth.resetSuccess')}
        </p>
      ) : (
        <form className="stack-md" onSubmit={handleSubmit}>
          <Input
            id="forgot-email"
            type="email"
            label={t('auth.email')}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoComplete="email"
          />
          {error ? (
            <p className="error-text" role="alert">
              {error}
            </p>
          ) : null}
          <Button type="submit" fullWidth loading={loading}>
            {loading ? t('auth.sendingResetLink') : t('auth.sendResetLink')}
          </Button>
        </form>
      )}

      <p className="auth-page__footer text-muted">
        <Link to={ROUTES.LOGIN}>{t('auth.backToLogin')}</Link>
      </p>
    </AuthLayout>
  );
}
