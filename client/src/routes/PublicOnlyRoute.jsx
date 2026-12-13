import { Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.js';
import { ROUTES } from '../constants/routes.constants.js';
import { ROLES } from '../constants/game.constants.js';
import { Loader } from '../components/Loader.jsx';
import { t } from '../i18n/index.js';

export function PublicOnlyRoute({ children }) {
  const { user, isBootstrapping } = useAuth();

  if (isBootstrapping) {
    return <Loader label={t('auth.checkingSession')} />;
  }

  if (user) {
    const dest = user.role === ROLES.ADMIN ? ROUTES.ADMIN_ROOT : ROUTES.DASHBOARD;
    return <Navigate to={dest} replace />;
  }

  return children;
}
