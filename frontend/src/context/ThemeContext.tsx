import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';

export type ThemeId =
  | 'light'
  | 'dark'
  | 'monokai'
  | 'onedark'
  | 'dracula'
  | 'nord'
  | 'solarized-dark';

export interface ThemeMeta {
  id: ThemeId;
  label: string;
  isDark: boolean;
  swatches: [string, string, string];
}

export const THEMES: ThemeMeta[] = [
  { id: 'light', label: 'Claro', isDark: false, swatches: ['#f8fafc', '#ffffff', '#4f46e5'] },
  { id: 'dark', label: 'Escuro', isDark: true, swatches: ['#0f172a', '#1e293b', '#6366f1'] },
  { id: 'monokai', label: 'Monokai', isDark: true, swatches: ['#272822', '#a6e22e', '#f92672'] },
  { id: 'onedark', label: 'One Dark', isDark: true, swatches: ['#282c34', '#61afef', '#c678dd'] },
  { id: 'dracula', label: 'Dracula', isDark: true, swatches: ['#282a36', '#bd93f9', '#ff79c6'] },
  { id: 'nord', label: 'Nord', isDark: true, swatches: ['#2e3440', '#88c0d0', '#a3be8c'] },
  {
    id: 'solarized-dark',
    label: 'Solarized Dark',
    isDark: true,
    swatches: ['#002b36', '#268bd2', '#2aa198'],
  },
];

export const THEME_STORAGE_KEY = 'hubschool:theme';
export const LAST_DARK_THEME_STORAGE_KEY = 'hubschool:last-dark-theme';

const VALID_THEME_IDS = new Set<ThemeId>(THEMES.map((t) => t.id));

function readStoredTheme(): ThemeId {
  try {
    const raw = window.localStorage.getItem(THEME_STORAGE_KEY) as ThemeId | null;
    if (raw && VALID_THEME_IDS.has(raw)) return raw;
  } catch {
    // ignore storage errors
  }
  return 'light';
}

function readStoredDarkTheme(): ThemeId {
  try {
    const raw = window.localStorage.getItem(LAST_DARK_THEME_STORAGE_KEY) as ThemeId | null;
    if (raw && VALID_THEME_IDS.has(raw) && raw !== 'light') return raw;
  } catch {
    // ignore storage errors
  }
  return 'dark';
}

interface ThemeContextValue {
  theme: ThemeId;
  themeMeta: ThemeMeta;
  isDark: boolean;
  setTheme: (theme: ThemeId) => void;
  toggleDarkLight: () => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<ThemeId>(() => readStoredTheme());
  const [lastDarkTheme, setLastDarkTheme] = useState<ThemeId>(() => readStoredDarkTheme());

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    document.documentElement.classList.toggle('dark', theme !== 'light');
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
      if (theme !== 'light') {
        window.localStorage.setItem(LAST_DARK_THEME_STORAGE_KEY, theme);
      }
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  function setTheme(next: ThemeId) {
    setThemeState(next);
    if (next !== 'light') {
      setLastDarkTheme(next);
    }
  }

  function toggleDarkLight() {
    if (theme === 'light') {
      setThemeState(lastDarkTheme !== 'light' ? lastDarkTheme : 'dark');
    } else {
      setLastDarkTheme(theme);
      setThemeState('light');
    }
  }

  const value = useMemo<ThemeContextValue>(() => {
    const themeMeta = THEMES.find((t) => t.id === theme) ?? THEMES[0];
    return {
      theme,
      themeMeta,
      isDark: themeMeta.isDark,
      setTheme,
      toggleDarkLight,
    };
  }, [theme, lastDarkTheme]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme deve ser usado dentro de ThemeProvider');
  }
  return ctx;
}
