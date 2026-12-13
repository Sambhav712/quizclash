import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ROUTES } from '../constants/routes.constants.js';
import { t } from '../i18n/index.js';
import { AuthLayout } from '../layouts/AuthLayout.jsx';
import { Input } from '../components/ui/Input.jsx';
import { Button } from '../components/ui/Button.jsx';
import './LoginPage.css';

export default function VerifyEmailPage() {
  const [token, setToken] = useState('');
  const [verified, setVerified] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!token.trim()) return;
    setVerified(true);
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
          <Button type="submit" fullWidth>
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

