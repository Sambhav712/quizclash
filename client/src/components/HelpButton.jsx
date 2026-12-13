import { t } from '../i18n/index.js';
import './HelpButton.css';

export function HelpButton({ onClick, disabled }) {
  return (
    <button type="button" className="btn help-button" onClick={onClick} disabled={disabled}>
      {t('game.helpButton')}
    </button>
  );
}
