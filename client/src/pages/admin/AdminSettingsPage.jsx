import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { adminApi } from '../../services/adminApi.js';
import { Loader } from '../../components/Loader.jsx';
import { t } from '../../i18n/index.js';
import './AdminPages.css';

export default function AdminSettingsPage() {
  const queryClient = useQueryClient();
  const { data, isLoading } = useQuery({
    queryKey: ['admin-settings'],
    queryFn: adminApi.getSettings,
  });

  const [jsonText, setJsonText] = useState('');
  const [status, setStatus] = useState('');

  useEffect(() => {
    if (data) {
      const editable = {
        difficulties: data.difficulties,
        scoring: data.scoring,
        game: data.game,
        playerColors: data.playerColors,
        badges: data.badges,
        announcementText: data.announcementText,
        featureFlags: data.featureFlags,
        ai: data.ai,
      };
      setJsonText(JSON.stringify(editable, null, 2));
    }
  }, [data]);

  const saveMutation = useMutation({
    mutationFn: () => adminApi.updateSettings(JSON.parse(jsonText)),
    onSuccess: () => {
      setStatus(t('admin.settings.saved'));
      queryClient.invalidateQueries({ queryKey: ['admin-settings'] });
      queryClient.invalidateQueries({ queryKey: ['public-config'] });
    },
    onError: (err) => setStatus(err.message),
  });

  if (isLoading) return <Loader label={t('app.loading')} />;

  return (
    <div className="stack-md">
      <h1>{t('admin.settings.title')}</h1>
      {status ? <p className="text-muted">{status}</p> : null}

      <section className="card stack-md">
        <textarea
          className="field__input admin-page__textarea"
          value={jsonText}
          onChange={(e) => setJsonText(e.target.value)}
        />
        <button
          type="button"
          className="btn btn--primary"
          disabled={saveMutation.isPending}
          onClick={() => saveMutation.mutate()}
        >
          {t('admin.settings.save')}
        </button>
      </section>
    </div>
  );
}

