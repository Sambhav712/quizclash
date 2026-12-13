import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { adminApi } from '../../services/adminApi.js';
import { ROLES } from '../../constants/game.constants.js';
import { Loader } from '../../components/Loader.jsx';
import { t } from '../../i18n/index.js';
import './AdminPages.css';

export default function AdminUsersPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['admin-users', search],
    queryFn: () => adminApi.listUsers(search),
  });

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ['admin-users'] });

  const banMutation = useMutation({
    mutationFn: ({ id, banned }) => adminApi.banUser(id, banned),
    onSuccess: invalidate,
  });

  const roleMutation = useMutation({
    mutationFn: ({ id, role }) => adminApi.changeUserRole(id, role),
    onSuccess: invalidate,
  });

  return (
    <div className="stack-md">
      <h1>{t('admin.users.title')}</h1>
      <input
        className="field__input"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder={t('admin.questions.searchPlaceholder')}
      />
      <section className="card">
        {isLoading ? (
          <Loader label={t('app.loading')} />
        ) : (
          <ul className="admin-page__list">
            {(data?.items || []).map((u) => (
              <li key={u._id} className="row-wrap">
                <strong>{u.username}</strong>
                <span className="text-muted">{u.email}</span>
                <select
                  className="field__input"
                  value={u.role}
                  onChange={(e) => roleMutation.mutate({ id: u._id, role: e.target.value })}
                >
                  {Object.values(ROLES).map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  className={`btn ${u.banned ? 'btn--secondary' : 'btn--danger'}`}
                  onClick={() => banMutation.mutate({ id: u._id, banned: !u.banned })}
                >
                  {u.banned ? t('admin.users.unban') : t('admin.users.ban')}
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

