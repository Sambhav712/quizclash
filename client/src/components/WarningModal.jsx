import { t } from '../i18n/index.js';
import './WarningModal.css';

export function WarningModal({ warning, onClose }) {
  if (!warning) return null;

  const isOut = warning.type === 'out';

  return (
    <div
      className="warning-modal__backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={isOut ? t('game.outTitle') : t('game.warningTitle')}
    >
      <div className={`warning-modal card ${isOut ? 'warning-modal--out' : ''}`.trim()}>
        <h3 className="warning-modal__title">
          {isOut ? t('game.outTitle') : t('game.warningTitle')}
        </h3>
        <p className="warning-modal__message">{warning.message}</p>
        <button type="button" className="btn btn--primary" onClick={onClose}>
          {t('game.understood')}
        </button>
      </div>
    </div>
  );
}
