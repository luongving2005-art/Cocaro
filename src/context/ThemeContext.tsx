import React, { createContext, useContext, useState, useEffect } from 'react';
import { ThemeId, ThemeConfig, THEMES, DEFAULT_THEME_ID } from '../types/theme';
import { soundFx } from '../utils/audio';

interface ThemeContextType {
  themeId: ThemeId;
  theme: ThemeConfig;
  setTheme: (id: ThemeId) => void;
  isThemeModalOpen: boolean;
  setIsThemeModalOpen: (open: boolean) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [themeId, setThemeIdState] = useState<ThemeId>(() => {
    try {
      const saved = localStorage.getItem('caro_theme_id') as ThemeId | null;
      if (saved && THEMES[saved]) {
        return saved;
      }
    } catch {
      // Ignore
    }
    return DEFAULT_THEME_ID;
  });

  const [isThemeModalOpen, setIsThemeModalOpen] = useState(false);

  const theme = THEMES[themeId] || THEMES[DEFAULT_THEME_ID];

  // Update CSS Variables and body theme attribute whenever theme changes
  useEffect(() => {
    try {
      const root = document.documentElement;
      root.style.setProperty('--theme-primary', theme.primaryColor);
      root.style.setProperty('--theme-primary-hover', theme.primaryHover);
      root.style.setProperty('--theme-accent', theme.accentColor);
      root.style.setProperty('--theme-glow', theme.bgGlow);
      root.style.setProperty('--theme-border', theme.borderGlow);
      root.style.setProperty('--theme-x', theme.xColor);
      root.style.setProperty('--theme-o', theme.oColor);
      root.setAttribute('data-theme', theme.id);
    } catch {
      // Ignore
    }
  }, [theme]);

  const setTheme = (id: ThemeId) => {
    if (THEMES[id]) {
      setThemeIdState(id);
      try {
        localStorage.setItem('caro_theme_id', id);
      } catch {
        // Ignore
      }
      soundFx.playClick();
    }
  };

  return (
    <ThemeContext.Provider
      value={{
        themeId,
        theme,
        setTheme,
        isThemeModalOpen,
        setIsThemeModalOpen,
      }}
    >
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

