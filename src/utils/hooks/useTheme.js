import { useState, useEffect } from 'react';
import { loadFromStorage, saveToStorage, STORAGE_KEYS } from '../localStorage';
import { THEMES } from '../constants';

export const useTheme = () => {
  const [theme, setTheme] = useState(() => {
    return loadFromStorage(STORAGE_KEYS.THEME, THEMES.DAYLIGHT);
  });

  useEffect(() => {
    document.body.className = `theme-${theme}`;
    saveToStorage(STORAGE_KEYS.THEME, theme);
  }, [theme]);

  const toggleTheme = (newTheme) => {
    if (Object.values(THEMES).includes(newTheme)) {
      setTheme(newTheme);
    }
  };

  return {
    theme,
    toggleTheme
  };
};
