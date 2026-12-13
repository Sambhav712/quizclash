import { Moon, Sun } from 'lucide-react';
import { t } from '../../i18n/index.js';
import { IconButton } from './IconButton.jsx';

export function ThemeToggle({ isDark, onToggle }) {
  return (
    <IconButton
      variant="secondary"
      size="sm"
      onClick={onToggle}
      label={isDark ? t('app.themeToLight') : t('app.themeToDark')}
    >
      {isDark ? <Sun size={16} aria-hidden="true" /> : <Moon size={16} aria-hidden="true" />}
    </IconButton>
  );
}

