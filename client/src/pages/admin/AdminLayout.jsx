import { NavLink, Outlet } from 'react-router-dom';
import { ROUTES } from '../../constants/routes.constants.js';
import { t } from '../../i18n/index.js';
import './AdminLayout.css';

const ADMIN_NAV_ITEMS = [
  { to: ROUTES.ADMIN_ROOT, labelKey: 'admin.nav.analytics', end: true },
  { to: ROUTES.ADMIN_QUESTIONS, labelKey: 'admin.nav.questions' },
  { to: ROUTES.ADMIN_TOPICS, labelKey: 'admin.nav.topics' },
  { to: ROUTES.ADMIN_SETTINGS, labelKey: 'admin.nav.settings' },
  { to: ROUTES.ADMIN_USERS, labelKey: 'admin.nav.users' },
  { to: ROUTES.ADMIN_ROOMS, labelKey: 'admin.nav.rooms' },
  { to: ROUTES.ADMIN_REPORTS, labelKey: 'admin.nav.reports' },
  { to: ROUTES.ADMIN_AUDIT, labelKey: 'admin.nav.audit' },
];

export function AdminLayout() {
  return (
    <div className="container admin-layout">
      <aside className="admin-layout__sidebar card">
        <div className="admin-layout__header">
          <h2 className="admin-layout__title">{t('admin.title')}</h2>
        </div>
        <nav className="admin-layout__nav" aria-label={t('admin.title')}>
          {ADMIN_NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `admin-layout__link ${isActive ? 'admin-layout__link--active' : ''}`.trim()
              }
            >
              {t(item.labelKey)}
            </NavLink>
          ))}
        </nav>
      </aside>
      <main className="admin-layout__content">
        <Outlet />
      </main>
    </div>
  );
}
