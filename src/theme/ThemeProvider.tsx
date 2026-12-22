import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { useColorScheme } from 'react-native';

import { themes, type Theme, type ThemeName } from './themes';

const STORAGE_KEY = 'theme';

const ThemeContext = createContext<{ theme: Theme; setTheme: (name: ThemeName) => void } | null>(
  null,
);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const system = useColorScheme();
  const [stored, setStored] = useState<ThemeName>();

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then((value) => {
      if (value && value in themes) setStored(value as ThemeName);
    });
  }, []);

  const setTheme = (name: ThemeName) => {
    setStored(name);
    AsyncStorage.setItem(STORAGE_KEY, name);
  };

  const theme = themes[stored ?? (system === 'light' ? 'white' : 'black')];

  return <ThemeContext.Provider value={{ theme, setTheme }}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) throw new Error('useTheme requiere ThemeProvider');
  return context;
}
