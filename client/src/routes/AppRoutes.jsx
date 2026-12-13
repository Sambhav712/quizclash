import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { ROUTES } from '../constants/routes.constants.js';
import { ROLES } from '../constants/game.constants.js';
import { useAuth } from '../hooks/useAuth.js';
import { ProtectedRoute } from './ProtectedRoute.jsx';
import { AdminRoute } from './AdminRoute.jsx';
import { PublicOnlyRoute } from './PublicOnlyRoute.jsx';
import { AdminLayout } from '../pages/admin/AdminLayout.jsx';
import { Loader } from '../components/Loader.jsx';
import { t } from '../i18n/index.js';

const LandingPage = lazy(() => import('../pages/LandingPage.jsx'));
const LoginPage = lazy(() => import('../pages/LoginPage.jsx'));
const SignupPage = lazy(() => import('../pages/SignupPage.jsx'));
const DashboardPage = lazy(() => import('../pages/DashboardPage.jsx'));
const SoloSetupPage = lazy(() => import('../pages/SoloSetupPage.jsx'));
const LobbyPage = lazy(() => import('../pages/LobbyPage.jsx'));
const GamePage = lazy(() => import('../pages/GamePage.jsx'));
const ResultPage = lazy(() => import('../pages/ResultPage.jsx'));
const WrongQuestionsPage = lazy(() => import('../pages/WrongQuestionsPage.jsx'));
const NotFoundPage = lazy(() => import('../pages/NotFoundPage.jsx'));

function HomeRoute() {
  const { user, isBootstrapping } = useAuth();
  if (isBootstrapping) return <Loader label={t('auth.checkingSession')} />;
  if (!user) return <LandingPage />;
  if (user.role === ROLES.ADMIN) return <Navigate to={ROUTES.ADMIN_ROOT} replace />;
  return <DashboardPage />;
}

const AdminDashboardPage = lazy(() => import('../pages/admin/AdminDashboardPage.jsx'));
const AdminQuestionsPage = lazy(() => import('../pages/admin/AdminQuestionsPage.jsx'));
const AdminTopicsPage = lazy(() => import('../pages/admin/AdminTopicsPage.jsx'));
const AdminSettingsPage = lazy(() => import('../pages/admin/AdminSettingsPage.jsx'));
const AdminUsersPage = lazy(() => import('../pages/admin/AdminUsersPage.jsx'));
const AdminRoomsPage = lazy(() => import('../pages/admin/AdminRoomsPage.jsx'));
const AdminReportsPage = lazy(() => import('../pages/admin/AdminReportsPage.jsx'));
const AdminAuditPage = lazy(() => import('../pages/admin/AdminAuditPage.jsx'));

export function AppRoutes() {
  return (
    <Suspense fallback={<Loader label={t('app.loading')} />}>
      <Routes>
        <Route
          path={ROUTES.LOGIN}
          element={
            <PublicOnlyRoute>
              <LoginPage />
            </PublicOnlyRoute>
          }
        />
        <Route
          path={ROUTES.SIGNUP}
          element={
            <PublicOnlyRoute>
              <SignupPage />
            </PublicOnlyRoute>
          }
        />

        <Route path={ROUTES.DASHBOARD} element={<HomeRoute />} />
        <Route
          path={ROUTES.SOLO_SETUP}
          element={
            <ProtectedRoute>
              <SoloSetupPage />
            </ProtectedRoute>
          }
        />
        <Route
          path={ROUTES.LOBBY}
          element={
            <ProtectedRoute>
              <LobbyPage />
            </ProtectedRoute>
          }
        />
        <Route
          path={ROUTES.GAME}
          element={
            <ProtectedRoute>
              <GamePage />
            </ProtectedRoute>
          }
        />
        <Route
          path={ROUTES.RESULT}
          element={
            <ProtectedRoute>
              <ResultPage />
            </ProtectedRoute>
          }
        />
        <Route
          path={ROUTES.WRONG_QUESTIONS}
          element={
            <ProtectedRoute>
              <WrongQuestionsPage />
            </ProtectedRoute>
          }
        />

        <Route
          path={ROUTES.ADMIN_ROOT}
          element={
            <AdminRoute>
              <AdminLayout />
            </AdminRoute>
          }
        >
          <Route index element={<AdminDashboardPage />} />
          <Route path={ROUTES.ADMIN_QUESTIONS.replace(`${ROUTES.ADMIN_ROOT}/`, '')} element={<AdminQuestionsPage />} />
          <Route path={ROUTES.ADMIN_TOPICS.replace(`${ROUTES.ADMIN_ROOT}/`, '')} element={<AdminTopicsPage />} />
          <Route path={ROUTES.ADMIN_SETTINGS.replace(`${ROUTES.ADMIN_ROOT}/`, '')} element={<AdminSettingsPage />} />
          <Route path={ROUTES.ADMIN_USERS.replace(`${ROUTES.ADMIN_ROOT}/`, '')} element={<AdminUsersPage />} />
          <Route path={ROUTES.ADMIN_ROOMS.replace(`${ROUTES.ADMIN_ROOT}/`, '')} element={<AdminRoomsPage />} />
          <Route path={ROUTES.ADMIN_REPORTS.replace(`${ROUTES.ADMIN_ROOT}/`, '')} element={<AdminReportsPage />} />
          <Route path={ROUTES.ADMIN_AUDIT.replace(`${ROUTES.ADMIN_ROOT}/`, '')} element={<AdminAuditPage />} />
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  );
}
