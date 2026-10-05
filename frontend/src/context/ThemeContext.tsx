import React, { createContext, useContext, useState, useLayoutEffect, type ReactNode } from 'react';

export type Theme = 'dark' | 'light';

interface ThemeContextType {
  theme: Theme;
  toggleTheme: () => void;
  setTheme: (theme: Theme) => void;
}

const ThemeContext = createContext<ThemeContextType | null>(null);

const THEME_STORAGE_KEY = 'chronos_theme';

export const ThemeProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [theme, setThemeState] = useState<Theme>(() => {
    try {
      const stored = localStorage.getItem(THEME_STORAGE_KEY);
      if (stored === 'light' || stored === 'dark') {
        return stored;
      }
    } catch {
      // Ignore localStorage errors (e.g. storage disabled/private browsing)
    }
    // Default to DARK so existing users see the current Chronos UI unchanged
    return 'dark';
  });

  useLayoutEffect(() => {
    const root = document.documentElement;

    // Temporarily suppress all transitions and animations across the DOM
    root.classList.add('theme-switching');

    if (theme === 'light') {
      root.classList.remove('dark');
      root.classList.add('light');
    } else {
      root.classList.remove('light');
      root.classList.add('dark');
    }

    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore localStorage write errors
    }

    // Force layout recalculation so the browser synchronously applies
    // the new theme colors with transitions suppressed
    void root.offsetHeight;

    // Use double requestAnimationFrame to ensure the new theme is painted
    // before re-enabling UI hover/focus transitions
    let raf1: number;
    let raf2: number;
    raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => {
        root.classList.remove('theme-switching');
      });
    });

    return () => {
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
      root.classList.remove('theme-switching');
    };
  }, [theme]);

  const setTheme = (newTheme: Theme) => {
    try {
      document.documentElement.classList.add('theme-switching');
    } catch {
      // Ignore errors in non-DOM environments
    }
    setThemeState(newTheme);
  };

  const toggleTheme = () => {
    try {
      document.documentElement.classList.add('theme-switching');
    } catch {
      // Ignore errors in non-DOM environments
    }
    setThemeState((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = (): ThemeContextType => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};
