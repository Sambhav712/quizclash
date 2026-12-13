import { t } from '../i18n/index.js';
import './SolutionPanel.css';

export function SolutionPanel({ reveal }) {
  if (!reveal) return null;

  return (
    <section className="solution-panel card" aria-label={t('game.solutionTitle')}>
      <h3 className="solution-panel__heading">{t('game.solutionTitle')}</h3>
      <p className="solution-panel__body">{reveal.solution}</p>
      {reveal.trick ? (
        <p className="solution-panel__trick">
          <strong>{t('game.trickLabel')}</strong> {reveal.trick}
        </p>
      ) : null}
    </section>
  );
}
