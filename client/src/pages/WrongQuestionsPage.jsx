import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Clock, Play, RotateCcw } from 'lucide-react';
import { wrongQuestionApi } from '../services/wrongQuestionApi.js';
import { Loader } from '../components/Loader.jsx';
import { Badge } from '../components/ui/Badge.jsx';
import { Button } from '../components/ui/Button.jsx';
import { t } from '../i18n/index.js';
import './WrongQuestionsPage.css';

function PracticeItem({ item, onMarkMastered, masterPending }) {
  const limitSec = item.question?.timeLimitSec || 30;
  const [practicing, setPracticing] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(limitSec);
  const [pickedOption, setPickedOption] = useState(null);

  useEffect(() => {
    if (!practicing || pickedOption !== null || secondsLeft <= 0) return undefined;
    const id = setInterval(() => {
      setSecondsLeft((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => clearInterval(id);
  }, [practicing, pickedOption, secondsLeft]);

  const startPractice = () => {
    setPickedOption(null);
    setSecondsLeft(limitSec);
    setPracticing(true);
  };

  const revealed = practicing && (pickedOption !== null || secondsLeft === 0);

  return (
    <article className="card wrong-page__item stack-md">
      <div className="wrong-page__meta">
        <Badge variant="primary">{item.question?.topic}</Badge>
        <Badge variant="secondary">{item.question?.difficulty}</Badge>
        <Badge variant="neutral">
          <Clock size={12} aria-hidden="true" /> {limitSec}s
        </Badge>
        <Badge variant="warning">{item.wrongCount}x</Badge>
      </div>

      <h3>{item.question?.text}</h3>

      {practicing ? (
        <div className="stack-sm">
          <div className="wrong-page__practice-bar">
            <span className="wrong-page__timer">
              {t('game.timeLeft')}: {secondsLeft}s / {limitSec}s
            </span>
            <Button size="sm" variant="ghost" onClick={() => setPracticing(false)}>
              {t('app.close')}
            </Button>
          </div>
          <div className="wrong-page__options">
            {(item.question?.options || []).map((opt, idx) => {
              const isCorrect = idx === item.answer?.correctOption;
              const isPicked = idx === pickedOption;
              const optClass = revealed
                ? isCorrect
                  ? 'wrong-page__opt wrong-page__opt--correct'
                  : isPicked
                    ? 'wrong-page__opt wrong-page__opt--wrong'
                    : 'wrong-page__opt'
                : 'wrong-page__opt';
              return (
                <button
                  key={opt}
                  type="button"
                  disabled={revealed}
                  className={optClass}
                  onClick={() => setPickedOption(idx)}
                >
                  <span>{idx + 1}.</span> {opt}
                </button>
              );
            })}
          </div>
        </div>
      ) : null}

      {(!practicing || revealed) && item.answer ? (
        <div className="stack-sm">
          <p className="wrong-page__correct">
            <strong>{t('wrong.correctAnswer')}</strong>{' '}
            {item.question?.options?.[item.answer.correctOption]}
          </p>
          <p className="text-muted">{item.answer.solution}</p>
        </div>
      ) : null}

      <div className="row-wrap">
        <Button
          size="sm"
          variant="primary"
          onClick={startPractice}
          iconLeft={practicing ? <RotateCcw size={14} /> : <Play size={14} />}
        >
          {practicing ? t('app.retry') : `${t('wrong.practiceVariation')} (${limitSec}s)`}
        </Button>

        {item.status === 'pending' ? (
          <Button
            size="sm"
            variant="secondary"
            disabled={masterPending}
            onClick={() => onMarkMastered(item.id)}
          >
            {t('wrong.markMastered')}
          </Button>
        ) : (
          <Badge variant="success">{t('wrong.mastered')}</Badge>
        )}
      </div>
    </article>
  );
}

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
          <PracticeItem
            key={item.id}
            item={item}
            masterPending={masterMutation.isPending}
            onMarkMastered={(id) => masterMutation.mutate(id)}
          />
        ))}
      </div>
    </main>
  );
}
