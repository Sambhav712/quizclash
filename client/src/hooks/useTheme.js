import { useCallback, useEffect, useState } from 'react';

const THEME_STORAGE_KEY = 'quizclash-theme';
const THEMES = Object.freeze({ DARK: 'dark', LIGHT: 'light' });

function getInitialTheme() {
  if (typeof window === 'undefined') return THEMES.DARK;
  const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
  if (saved === THEMES.DARK || saved === THEMES.LIGHT) return saved;
  if (window.matchMedia?.('(prefers-color-scheme: light)').matches) {
    return THEMES.LIGHT;
  }
  return THEMES.DARK;
}

export function useTheme() {
  const [theme, setThemeState] = useState(getInitialTheme);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage quota errors
    }
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setThemeState((prev) => (prev === THEMES.DARK ? THEMES.LIGHT : THEMES.DARK));
  }, []);

  const setTheme = useCallback((nextTheme) => {
    if (nextTheme === THEMES.DARK || nextTheme === THEMES.LIGHT) {
      setThemeState(nextTheme);
    }
  }, []);

  return {
    theme,
    isDark: theme === THEMES.DARK,
    toggleTheme,
    setTheme,
  };
}

