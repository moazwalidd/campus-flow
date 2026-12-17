import { createContext, useContext, useEffect, useState } from 'react';

const ThemeContext = createContext(null);

// Provides the current theme ("light" / "dark") to every component in the app
export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => localStorage.getItem('cf-theme') || 'light');

  // Whenever the theme changes: apply it to <html> and remember it
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem('cf-theme', theme);
  }, [theme]);

  const toggleTheme = () => setTheme((current) => (current === 'light' ? 'dark' : 'light'));

  return (
    <ThemeContext.Provider value={{ theme, setTheme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
