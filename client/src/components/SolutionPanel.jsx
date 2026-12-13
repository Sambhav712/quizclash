import { CheckCircle2, Lightbulb } from 'lucide-react';
import { t } from '../i18n/index.js';
import './SolutionPanel.css';

export function SolutionPanel({ reveal, question }) {
  if (!reveal) return null;

  const correctOptionText =
    question?.options && reveal.correctOption !== undefined && reveal.correctOption !== null
      ? question.options[reveal.correctOption]
      : null;

  return (
    <section className="solution-panel card" aria-label={t('game.solutionTitle')}>
      <div className="solution-panel__head">
        <h3 className="solution-panel__heading">{t('game.solutionTitle')}</h3>
        {reveal.timedOut ? (
          <span className="solution-panel__tag">{t('game.timeoutBanner')}</span>
        ) : null}
      </div>

      {correctOptionText ? (
        <p className="solution-panel__answer">
          <CheckCircle2 size={16} aria-hidden="true" />
          <strong>{t('wrong.correctAnswer')}:</strong> <span>{correctOptionText}</span>
        </p>
      ) : null}

      <p className="solution-panel__body">{reveal.solution}</p>

      {reveal.trick ? (
        <p className="solution-panel__trick">
          <Lightbulb size={15} aria-hidden="true" />
          <span>
            <strong>{t('game.trickLabel')}:</strong> {reveal.trick}
          </span>
        </p>
      ) : null}
    </section>
  );
}
