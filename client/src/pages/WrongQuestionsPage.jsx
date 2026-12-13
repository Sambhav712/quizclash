import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { wrongQuestionApi } from '../services/wrongQuestionApi.js';
import { Loader } from '../components/Loader.jsx';
import { t } from '../i18n/index.js';
import './WrongQuestionsPage.css';

export default function WrongQuestionsPage() {
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState('pending');

  const { data: items = [], isLoading, error } = useQuery({
    queryKey: ['wrong-questions', filter],
    queryFn: () => wrongQuestionApi.list(filter === 'all' ? '' : filter),
  });

  const masterMutation = useMutation({
    mutationFn: (id) => wrongQuestionApi.markMastered(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['wrong-questions'] });
    },
  });

  return (
    <main className="container page-shell">
      <section className="card wrong-page__header">
        <div>
          <h1>{t('wrong.title')}</h1>
          <p className="text-muted">{t('wrong.subtitle')}</p>
        </div>
        <div className="row-wrap">
          {['pending', 'mastered', 'all'].map((tab) => (
            <button
              key={tab}
              type="button"
              className={`btn ${filter === tab ? 'btn--primary' : 'btn--secondary'}`}
              onClick={() => setFilter(tab)}
            >
              {t(`wrong.filters.${tab}`)}
            </button>
          ))}
        </div>
      </section>

      {isLoading ? <Loader label={t('wrong.loading')} /> : null}
      {error ? <p className="error-text">{error.message}</p> : null}

      {!isLoading && items.length === 0 ? (
        <section className="card">
          <p className="text-muted">{t('wrong.empty')}</p>
        </section>
      ) : null}

      <div className="wrong-page__list">
        {items.map((item) => (
          <article key={item.id} className="card wrong-page__item stack-md">
            <div className="wrong-page__meta">
              <span className="wrong-page__badge">{item.question?.topic}</span>
              <span className="wrong-page__badge">{item.question?.difficulty}</span>
              <span className="wrong-page__badge">{item.wrongCount}x</span>
            </div>

            <h3>{item.question?.text}</h3>

            {item.answer ? (
              <div className="stack-sm">
                <p className="wrong-page__correct">
                  <strong>{t('wrong.correctAnswer')}</strong>{' '}
                  {item.question?.options?.[item.answer.correctOption]}
                </p>
                <p className="text-muted">{item.answer.solution}</p>
              </div>
            ) : null}

            {item.status === 'pending' ? (
              <div>
                <button
                  type="button"
                  className="btn btn--secondary"
                  disabled={masterMutation.isPending}
                  onClick={() => masterMutation.mutate(item.id)}
                >
                  {t('wrong.markMastered')}
                </button>
              </div>
            ) : (
              <span className="wrong-page__mastered">{t('wrong.mastered')}</span>
            )}
          </article>
        ))}
      </div>
    </main>
  );
}
