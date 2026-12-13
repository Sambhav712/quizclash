import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authApi } from '../services/authApi.js';
import { useAuthStore } from '../store/authStore.js';
import { ROUTES } from '../constants/routes.constants.js';
import { evaluatePasswordStrength } from '../utils/validators.js';
import { t } from '../i18n/index.js';
import { AuthLayout } from '../layouts/AuthLayout.jsx';
import { Input, PasswordInput } from '../components/ui/Input.jsx';
import { Button } from '../components/ui/Button.jsx';
import './LoginPage.css';
import './SignupPage.css';

export default function SignupPage() {
  const navigate = useNavigate();
  const setSession = useAuthStore((s) => s.setSession);
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const strength = useMemo(() => evaluatePasswordStrength(password), [password]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!strength.isStrong) {
      setError(t('auth.passwordStrength.requirementError'));
      return;
    }
    setLoading(true);
    try {
      const data = await authApi.signup({ email, username, password });
      setSession(data.user, data.accessToken);
      navigate(ROUTES.DASHBOARD, { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const ruleItems = [
    { key: 'minLength', passed: strength.checks.minLength },
    { key: 'uppercase', passed: strength.checks.uppercase },
    { key: 'lowercase', passed: strength.checks.lowercase },
    { key: 'number', passed: strength.checks.number },
    { key: 'special', passed: strength.checks.special },
  ];

  return (
    <AuthLayout>
      <div className="auth-page__head">
        <h1 className="auth-page__title">{t('auth.signupTitle')}</h1>
        <p className="text-muted">{t('auth.signupSubtitle')}</p>
      </div>

      <form className="stack-md" onSubmit={handleSubmit}>
        <Input
          id="signup-email"
          type="email"
          label={t('auth.email')}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          autoComplete="email"
        />

        <Input
          id="signup-username"
          type="text"
          label={t('auth.username')}
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          minLength={3}
          maxLength={24}
          required
          autoComplete="username"
        />

        <div className="stack-sm">
          <PasswordInput
            id="signup-password"
            label={t('auth.password')}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            minLength={8}
            required
            autoComplete="new-password"
          />

          {password ? (
            <div className="signup-page__strength" aria-live="polite">
              <div className="signup-page__strength-bar">
                <div
                  className={`signup-page__strength-fill signup-page__strength-fill--${strength.level}`}
                  style={{ '--strength-width': `${strength.percent}%` }}
                />
              </div>
              <span
                className={`signup-page__strength-label signup-page__strength-label--${strength.level}`}
              >
                {t(`auth.passwordStrength.${strength.level}`)}
              </span>
              <ul className="signup-page__rules">
                {ruleItems.map((rule) => (
                  <li
                    key={rule.key}
                    className={`signup-page__rule ${rule.passed ? 'signup-page__rule--passed' : ''}`.trim()}
                  >
                    {t(`auth.passwordStrength.${rule.key}`)}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>

        {error ? (
          <p className="error-text" role="alert">
            {error}
          </p>
        ) : null}

        <Button type="submit" fullWidth loading={loading}>
          {loading ? t('auth.signingUp') : t('auth.signUp')}
        </Button>
      </form>

      <p className="auth-page__footer text-muted">
        {t('auth.haveAccount')} <Link to={ROUTES.LOGIN}>{t('auth.signIn')}</Link>
      </p>
    </AuthLayout>
  );
}
