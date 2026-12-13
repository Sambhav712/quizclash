import { Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.js';
import { ROUTES } from '../constants/routes.constants.js';
import { ROLES } from '../constants/game.constants.js';
import { Loader } from '../components/Loader.jsx';
import { t } from '../i18n/index.js';

export function AdminRoute({ children }) {
  const { user, isBootstrapping } = useAuth();

  if (isBootstrapping) {
    return <Loader label={t('auth.checkingSession')} />;
  }

  if (!user) {
    return <Navigate to={ROUTES.LOGIN} replace />;
  }

  if (user.role !== ROLES.ADMIN && user.role !== ROLES.MODERATOR) {
    return <Navigate to={ROUTES.DASHBOARD} replace />;
  }

  return children;
}

