import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { adminApi } from '../../services/adminApi.js';
import { Loader } from '../../components/Loader.jsx';
import { t } from '../../i18n/index.js';
import './AdminPages.css';

export default function AdminTopicsPage() {
  const queryClient = useQueryClient();
  const [name, setName] = useState('');
  const [category, setCategory] = useState('');
  const [subcategory, setSubcategory] = useState('');
  const [tags, setTags] = useState('');

  const { data: topics = [], isLoading } = useQuery({
    queryKey: ['admin-topics'],
    queryFn: adminApi.listTopics,
  });

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ['admin-topics'] });
    queryClient.invalidateQueries({ queryKey: ['public-config'] });
  };

  const createMutation = useMutation({
    mutationFn: () =>
      adminApi.createTopic({
        name,
        category,
        subcategory,
        tags: tags
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
      }),
    onSuccess: () => {
      setName('');
      setCategory('');
      setSubcategory('');
      setTags('');
      invalidate();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => adminApi.deleteTopic(id),
    onSuccess: invalidate,
  });

  return (
    <div className="stack-md">
      <h1>{t('admin.topics.title')}</h1>

      <section className="card stack-md">
        <form
          className="stack-md"
          onSubmit={(e) => {
            e.preventDefault();
            createMutation.mutate();
          }}
        >
          <div className="admin-page__grid">
            <input
              className="field__input"
              placeholder={t('dashboard.topic')}
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
            <input
              className="field__input"
              placeholder={t('admin.topics.categoryPlaceholder')}
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              required
            />
            <input
              className="field__input"
              placeholder={t('admin.topics.subcategoryPlaceholder')}
              value={subcategory}
              onChange={(e) => setSubcategory(e.target.value)}
            />
            <input
              className="field__input"
              placeholder={t('admin.topics.tagsPlaceholder')}
              value={tags}
              onChange={(e) => setTags(e.target.value)}
            />
          </div>
          <button type="submit" className="btn btn--primary" disabled={createMutation.isPending}>
            {t('admin.topics.create')}
          </button>
        </form>
      </section>

      <section className="card">
        {isLoading ? (
          <Loader label={t('app.loading')} />
        ) : topics.length === 0 ? (
          <p className="text-muted">{t('admin.topics.empty')}</p>
        ) : (
          <ul className="admin-page__list">
            {topics.map((topic) => (
              <li key={topic._id} className="row-wrap">
                <strong>{topic.name}</strong>
                <span className="text-muted">
                  {topic.category}
                  {topic.subcategory ? ` / ${topic.subcategory}` : ''}
                </span>
                <button
                  type="button"
                  className="btn btn--danger"
                  onClick={() => deleteMutation.mutate(topic._id)}
                >
                  {t('admin.questions.delete')}
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

