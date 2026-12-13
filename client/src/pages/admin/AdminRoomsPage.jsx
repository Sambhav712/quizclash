import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { adminApi } from '../../services/adminApi.js';
import { ROOM_STATUSES } from '../../constants/game.constants.js';
import { Loader } from '../../components/Loader.jsx';
import { t } from '../../i18n/index.js';
import './AdminPages.css';

export default function AdminRoomsPage() {
  const queryClient = useQueryClient();
  const { data, isLoading } = useQuery({
    queryKey: ['admin-rooms'],
    queryFn: () => adminApi.listRooms(),
  });

  const endMutation = useMutation({
    mutationFn: (id) => adminApi.endRoom(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin-rooms'] }),
  });

  return (
    <div className="stack-md">
      <h1>{t('admin.rooms.title')}</h1>
      <section className="card">
        {isLoading ? (
          <Loader label={t('app.loading')} />
        ) : !data?.items?.length ? (
          <p className="text-muted">{t('admin.rooms.empty')}</p>
        ) : (
          <ul className="admin-page__list">
            {data.items.map((room) => (
              <li key={room._id} className="row-wrap">
                <strong>{room.code}</strong>
                <span className="text-muted">
                  {room.topic} · {room.status}
                </span>
                {room.status !== ROOM_STATUSES.FINISHED ? (
                  <button
                    type="button"
                    className="btn btn--danger"
                    onClick={() => endMutation.mutate(room._id)}
                  >
                    {t('admin.rooms.endRoom')}
                  </button>
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

