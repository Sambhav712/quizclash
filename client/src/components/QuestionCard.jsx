import { useEffect } from 'react';
import { OptionButton } from './OptionButton.jsx';
import { t } from '../i18n/index.js';
import './QuestionCard.css';

export function QuestionCard({
  question,
  questionIndex,
  totalQuestions,
  selectedOption,
  correctOption,
  disabled,
  cooldownLeftSec,
  onSelect,
}) {
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (disabled) return;
      if (['1', '2', '3', '4'].includes(e.key)) {
        const tag = e.target?.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA') return;
        onSelect(Number(e.key) - 1);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [disabled, onSelect]);

  if (!question) return null;

  return (
    <section className="question-card card" aria-live="polite">
      <div className="question-card__meta">
        <span className="question-card__badge">
          {(questionIndex ?? 0) + 1} / {totalQuestions}
        </span>
        <span className="question-card__badge">{question.difficulty}</span>
        <span className="question-card__badge">{question.topic}</span>
      </div>

      <h2 className="question-card__title">{question.text}</h2>

      {cooldownLeftSec > 0 ? (
        <p className="question-card__cooldown" role="alert">
          {t('game.cooldown', { sec: cooldownLeftSec })}
        </p>
      ) : null}

      <div className="question-card__options">
        {question.options.map((opt, idx) => {
          let status = 'default';
          if (correctOption !== null && correctOption !== undefined) {
            if (idx === correctOption) status = 'correct';
            else if (idx === selectedOption) status = 'wrong';
          }
          return (
            <OptionButton
              key={idx}
              index={idx}
              label={opt}
              status={status}
              selected={selectedOption === idx}
              disabled={disabled}
              onSelect={onSelect}
            />
          );
        })}
      </div>
    </section>
  );
}
