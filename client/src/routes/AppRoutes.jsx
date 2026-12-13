import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { ROUTES } from '../constants/routes.constants.js';
import { ROLES } from '../constants/game.constants.js';
import { useAuth } from '../hooks/useAuth.js';
import { ProtectedRoute } from './ProtectedRoute.jsx';
import { AdminRoute } from './AdminRoute.jsx';
import { PublicOnlyRoute } from './PublicOnlyRoute.jsx';
import { AppLayout } from '../layouts/AppLayout.jsx';
import { AdminLayout } from '../pages/admin/AdminLayout.jsx';
import { ErrorPage, ForbiddenPage, LegalPage, MaintenancePage } from '../pages/SystemPage.jsx';
import { Loader } from '../components/Loader.jsx';
import { t } from '../i18n/index.js';

const LandingPage = lazy(() => import('../pages/LandingPage.jsx'));
const LoginPage = lazy(() => import('../pages/LoginPage.jsx'));
const SignupPage = lazy(() => import('../pages/SignupPage.jsx'));
const ForgotPasswordPage = lazy(() => import('../pages/ForgotPasswordPage.jsx'));
const ResetPasswordPage = lazy(() => import('../pages/ResetPasswordPage.jsx'));
const VerifyEmailPage = lazy(() => import('../pages/VerifyEmailPage.jsx'));
const DashboardPage = lazy(() => import('../pages/DashboardPage.jsx'));
const SoloSetupPage = lazy(() => import('../pages/SoloSetupPage.jsx'));
const LobbyPage = lazy(() => import('../pages/LobbyPage.jsx'));
const GamePage = lazy(() => import('../pages/GamePage.jsx'));
const ResultPage = lazy(() => import('../pages/ResultPage.jsx'));
const ReportPage = lazy(() => import('../pages/ReportPage.jsx'));
const WrongQuestionsPage = lazy(() => import('../pages/WrongQuestionsPage.jsx'));
const FriendsPage = lazy(() => import('../pages/FriendsPage.jsx'));
const ProfilePage = lazy(() => import('../pages/ProfilePage.jsx'));
const PublicProfilePage = lazy(() => import('../pages/PublicProfilePage.jsx'));
const LeaderboardPage = lazy(() => import('../pages/LeaderboardPage.jsx'));
const NotFoundPage = lazy(() => import('../pages/NotFoundPage.jsx'));

const AdminDashboardPage = lazy(() => import('../pages/admin/AdminDashboardPage.jsx'));
const AdminQuestionsPage = lazy(() => import('../pages/admin/AdminQuestionsPage.jsx'));
const AdminTopicsPage = lazy(() => import('../pages/admin/AdminTopicsPage.jsx'));
const AdminSettingsPage = lazy(() => import('../pages/admin/AdminSettingsPage.jsx'));
const AdminUsersPage = lazy(() => import('../pages/admin/AdminUsersPage.jsx'));
const AdminRoomsPage = lazy(() => import('../pages/admin/AdminRoomsPage.jsx'));
const AdminReportsPage = lazy(() => import('../pages/admin/AdminReportsPage.jsx'));
const AdminAuditPage = lazy(() => import('../pages/admin/AdminAuditPage.jsx'));

function HomeRoute() {
  const { user, isBootstrapping } = useAuth();
  if (isBootstrapping) return <Loader label={t('auth.checkingSession')} />;
  if (!user) return <LandingPage />;
  if (user.role === ROLES.ADMIN) return <Navigate to={ROUTES.ADMIN_ROOT} replace />;
  return (
    <AppLayout>
      <DashboardPage />
    </AppLayout>
  );
}

export function AppRoutes({ isDark, onToggleTheme }) {
  return (
    <Suspense fallback={<Loader label={t('app.loading')} />}>
      <Routes>
        <Route path={ROUTES.HOME} element={<HomeRoute />} />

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
        <Route
          path={ROUTES.FORGOT_PASSWORD}
          element={
            <PublicOnlyRoute>
              <ForgotPasswordPage />
            </PublicOnlyRoute>
          }
        />
        <Route
          path={ROUTES.RESET_PASSWORD}
          element={
            <PublicOnlyRoute>
              <ResetPasswordPage />
            </PublicOnlyRoute>
          }
        />
        <Route path={ROUTES.VERIFY_EMAIL} element={<VerifyEmailPage />} />

        <Route
          path={ROUTES.SOLO_SETUP}
          element={
            <ProtectedRoute>
              <AppLayout>
                <SoloSetupPage />
              </AppLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path={ROUTES.LOBBY}
          element={
            <ProtectedRoute>
              <AppLayout>
                <LobbyPage />
              </AppLayout>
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
              <AppLayout>
                <ResultPage />
              </AppLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path={ROUTES.REPORT}
          element={
            <ProtectedRoute>
              <AppLayout>
                <ReportPage />
              </AppLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path={ROUTES.WRONG_QUESTIONS}
          element={
            <ProtectedRoute>
              <AppLayout>
                <WrongQuestionsPage />
              </AppLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path={ROUTES.FRIENDS}
          element={
            <ProtectedRoute>
              <AppLayout>
                <FriendsPage />
              </AppLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path={ROUTES.PROFILE}
          element={
            <ProtectedRoute>
              <AppLayout>
                <ProfilePage isDark={isDark} onToggleTheme={onToggleTheme} />
              </AppLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path={ROUTES.PUBLIC_PROFILE}
          element={
            <ProtectedRoute>
              <AppLayout>
                <PublicProfilePage />
              </AppLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path={ROUTES.LEADERBOARD}
          element={
            <ProtectedRoute>
              <AppLayout>
                <LeaderboardPage />
              </AppLayout>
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
          <Route
            path={ROUTES.ADMIN_QUESTIONS.replace(`${ROUTES.ADMIN_ROOT}/`, '')}
            element={<AdminQuestionsPage />}
          />
          <Route
            path={ROUTES.ADMIN_TOPICS.replace(`${ROUTES.ADMIN_ROOT}/`, '')}
            element={<AdminTopicsPage />}
          />
          <Route
            path={ROUTES.ADMIN_SETTINGS.replace(`${ROUTES.ADMIN_ROOT}/`, '')}
            element={<AdminSettingsPage />}
          />
          <Route
            path={ROUTES.ADMIN_USERS.replace(`${ROUTES.ADMIN_ROOT}/`, '')}
            element={<AdminUsersPage />}
          />
          <Route
            path={ROUTES.ADMIN_ROOMS.replace(`${ROUTES.ADMIN_ROOT}/`, '')}
            element={<AdminRoomsPage />}
          />
          <Route
            path={ROUTES.ADMIN_REPORTS.replace(`${ROUTES.ADMIN_ROOT}/`, '')}
            element={<AdminReportsPage />}
          />
          <Route
            path={ROUTES.ADMIN_AUDIT.replace(`${ROUTES.ADMIN_ROOT}/`, '')}
            element={<AdminAuditPage />}
          />
        </Route>

        <Route path={ROUTES.FORBIDDEN} element={<ForbiddenPage />} />
        <Route path={ROUTES.ERROR} element={<ErrorPage />} />
        <Route path={ROUTES.MAINTENANCE} element={<MaintenancePage />} />
        <Route path={ROUTES.LEGAL_PRIVACY} element={<LegalPage type="privacy" />} />
        <Route path={ROUTES.LEGAL_TERMS} element={<LegalPage type="terms" />} />
        <Route path={ROUTES.LEGAL_COOKIES} element={<LegalPage type="cookies" />} />

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  );
}
