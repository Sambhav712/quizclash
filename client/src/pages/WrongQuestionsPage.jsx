import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Clock, Eye, EyeOff, Play, RotateCcw } from 'lucide-react';
import { wrongQuestionApi } from '../services/wrongQuestionApi.js';
import { Loader } from '../components/Loader.jsx';
import { Badge } from '../components/ui/Badge.jsx';
import { Button } from '../components/ui/Button.jsx';
import { SegmentedControl } from '../components/ui/SegmentedControl.jsx';
import { t } from '../i18n/index.js';
import './WrongQuestionsPage.css';

function PracticeItem({ item, onMarkMastered }) {
  const baseLimitSec = item.question?.timeLimitSec || 30;
  const [solutionVisible, setSolutionVisible] = useState(false);
  const [hasViewedSolution, setHasViewedSolution] = useState(false);
  const [variationMode, setVariationMode] = useState('same');
  const [activeVariation, setActiveVariation] = useState(null);
  const [variationLoading, setVariationLoading] = useState(false);
  const [variationError, setVariationError] = useState('');
  const [statusMessage, setStatusMessage] = useState('');

  const [practicing, setPracticing] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(baseLimitSec);
  const [pickedOption, setPickedOption] = useState(null);

  const displayedQuestion = activeVariation || item.question;
  const activeLimitSec = displayedQuestion?.timeLimitSec || baseLimitSec;
  const activeCorrectOption = activeVariation
    ? activeVariation.correctOption
    : item.answer?.correctOption;
  const activeSolutionText = activeVariation ? activeVariation.solution : item.answer?.solution;

  const loadFreshVariation = async (mode = variationMode) => {
    setVariationError('');
    setVariationLoading(true);
    try {
      const fresh = await wrongQuestionApi.getVariation(item.id, mode);
      setActiveVariation(fresh);
      setPickedOption(null);
      setSecondsLeft(fresh.timeLimitSec || baseLimitSec);
      setSolutionVisible(false);
      setPracticing(true);
    } catch (err) {
      setVariationError(err.message);
    } finally {
      setVariationLoading(false);
    }
  };

  useEffect(() => {
    if (!practicing || pickedOption !== null || secondsLeft <= 0) return undefined;
    const id = setInterval(() => {
      setSecondsLeft((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => clearInterval(id);
  }, [practicing, pickedOption, secondsLeft]);

  // Auto-generate a fresh variation whenever time runs out without an answer
  useEffect(() => {
    if (practicing && pickedOption === null && secondsLeft === 0 && !variationLoading) {
      setStatusMessage(t('wrong.wrongRetryNotice'));
      loadFreshVariation(variationMode);
    }
  }, [practicing, pickedOption, secondsLeft]);

  const handleToggleSolution = () => {
    setSolutionVisible((prev) => {
      const next = !prev;
      if (next) setHasViewedSolution(true);
      return next;
    });
  };

  const handleStartPractice = async () => {
    setStatusMessage('');
    setVariationError('');
    setPickedOption(null);

    if (hasViewedSolution) {
      await loadFreshVariation(variationMode);
      return;
    }

    setActiveVariation(null);
    setSecondsLeft(baseLimitSec);
    setSolutionVisible(false);
    setPracticing(true);
  };

  const handleSelectOption = async (idx) => {
    if (pickedOption !== null || variationLoading) return;
    setPickedOption(idx);

    if (idx === activeCorrectOption) {
      setStatusMessage(t('wrong.solvedMastered'));
      if (item.status === 'pending') {
        onMarkMastered(item.id);
      }
    } else {
      setStatusMessage(t('wrong.wrongRetryNotice'));
      setTimeout(() => {
        loadFreshVariation(variationMode);
      }, 1500);
    }
  };

  const revealed = practicing && (pickedOption !== null || secondsLeft === 0);

  return (
    <article className="card wrong-page__item stack-md">
      <div className="wrong-page__meta">
        <Badge variant="primary">{displayedQuestion?.topic}</Badge>
        <Badge variant="secondary">{displayedQuestion?.difficulty}</Badge>
        <Badge variant="neutral">
          <Clock size={12} aria-hidden="true" /> {activeLimitSec}s
        </Badge>
        <Badge variant="warning">{item.wrongCount}x</Badge>
        {item.status === 'mastered' ? (
          <Badge variant="success">{t('wrong.mastered')}</Badge>
        ) : null}
      </div>

      <h3>{displayedQuestion?.text}</h3>

      {hasViewedSolution && !practicing ? (
        <p className="wrong-page__variation-note">{t('wrong.variationNotice')}</p>
      ) : null}

      {practicing ? (
        <div className="stack-sm">
          <div className="wrong-page__practice-bar">
            <span className="wrong-page__timer">
              {t('game.timeLeft')}: {secondsLeft}s / {activeLimitSec}s
            </span>
            <Button size="sm" variant="ghost" onClick={() => setPracticing(false)}>
              {t('app.close')}
            </Button>
          </div>
          <div className="wrong-page__options">
            {(displayedQuestion?.options || []).map((opt, idx) => {
              const isCorrect = idx === activeCorrectOption;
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
                  key={`${idx}-${opt}`}
                  type="button"
                  disabled={revealed || variationLoading}
                  className={optClass}
                  onClick={() => handleSelectOption(idx)}
                >
                  <span>{idx + 1}.</span> {opt}
                </button>
              );
            })}
          </div>
        </div>
      ) : null}

      {statusMessage ? (
        <p className="wrong-page__variation-note" role="status">
          {statusMessage}
        </p>
      ) : null}

      {solutionVisible || revealed ? (
        <div className="stack-sm wrong-page__solution">
          <p className="wrong-page__correct">
            <strong>{t('wrong.correctAnswer')}</strong>{' '}
            {displayedQuestion?.options?.[activeCorrectOption]}
          </p>
          <p className="text-muted">{activeSolutionText}</p>
        </div>
      ) : null}

      {variationError ? (
        <p className="error-text" role="alert">
          {variationError}
        </p>
      ) : null}

      <div className="wrong-page__actions">
        <Button
          size="sm"
          variant="secondary"
          onClick={handleToggleSolution}
          iconLeft={solutionVisible ? <EyeOff size={14} /> : <Eye size={14} />}
        >
          {solutionVisible ? t('wrong.hideSolution') : t('wrong.showSolution')}
        </Button>

        {hasViewedSolution ? (
          <SegmentedControl
            label={t('wrong.practiceVariation')}
            value={variationMode}
            onChange={setVariationMode}
            options={[
              { value: 'easier', label: t('wrong.variationEasier') },
              { value: 'same', label: t('wrong.variationSame') },
              { value: 'harder', label: t('wrong.variationHarder') },
            ]}
          />
        ) : null}

        <Button
          size="sm"
          variant="primary"
          loading={variationLoading}
          onClick={handleStartPractice}
          iconLeft={practicing ? <RotateCcw size={14} /> : <Play size={14} />}
        >
          {variationLoading
            ? t('wrong.generatingVariation')
            : hasViewedSolution
              ? `${t('wrong.practiceModified')} (${activeLimitSec}s)`
              : `${t('wrong.practiceQuestion')} (${baseLimitSec}s)`}
        </Button>

        {item.status === 'pending' ? (
          <span className="text-muted wrong-page__hint">{t('wrong.solveToMasterHint')}</span>
        ) : null}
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
          <h2>{t('wrong.title')}</h2>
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
            onMarkMastered={(id) => masterMutation.mutate(id)}
          />
        ))}
      </div>
    </main>
  );
}
