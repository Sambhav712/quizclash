import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { authApi } from '../services/authApi.js';
import { ROUTES } from '../constants/routes.constants.js';
import { t } from '../i18n/index.js';
import { AuthLayout } from '../layouts/AuthLayout.jsx';
import { Input } from '../components/ui/Input.jsx';
import { Button } from '../components/ui/Button.jsx';
import './LoginPage.css';

export default function VerifyEmailPage() {
  const [searchParams] = useSearchParams();
  const initialToken = searchParams.get('token') || '';
  const [token, setToken] = useState(initialToken);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [verified, setVerified] = useState(false);

  useEffect(() => {
    if (!initialToken) return;
    setLoading(true);
    authApi
      .verifyEmail(initialToken)
      .then(() => setVerified(true))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [initialToken]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!token.trim()) return;
    setError('');
    setLoading(true);
    try {
      await authApi.verifyEmail(token.trim());
      setVerified(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <div className="auth-page__head">
        <h1 className="auth-page__title">{t('auth.verifyTitle')}</h1>
        <p className="text-muted">{t('auth.verifySubtitle')}</p>
      </div>

      {verified ? (
        <p className="auth-page__notice" role="status">
          {t('auth.verifiedSuccess')}
        </p>
      ) : (
        <form className="stack-md" onSubmit={handleSubmit}>
          <Input
            id="verify-token"
            label={t('auth.verificationCode')}
            value={token}
            onChange={(e) => setToken(e.target.value)}
            required
          />
          {error ? (
            <p className="error-text" role="alert">
              {error}
            </p>
          ) : null}
          <Button type="submit" fullWidth loading={loading}>
            {t('auth.verifyButton')}
          </Button>
        </form>
      )}

      <p className="auth-page__footer text-muted">
        <Link to={ROUTES.LOGIN}>{t('auth.backToLogin')}</Link>
      </p>
    </AuthLayout>
  );
}
