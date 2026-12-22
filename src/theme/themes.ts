export type ThemeName = 'dark' | 'light';

export interface Theme {
  name: ThemeName;
  mapStyle: string;
  colors: {
    panel: string;
    card: string;
    text: string;
    textMuted: string;
    border: string;
    accent: string;
    onAccent: string;
    success: string;
    danger: string;
  };
}

export const themes: Record<ThemeName, Theme> = {
  dark: {
    name: 'dark',
    mapStyle: 'https://tiles.openfreemap.org/styles/dark',
    colors: {
      panel: 'rgba(18, 20, 26, 0.96)',
      card: '#1e2129',
      text: '#f2f3f5',
      textMuted: '#9aa0ac',
      border: '#2c303a',
      accent: '#7c8cff',
      onAccent: '#0b0d14',
      success: '#4cc38a',
      danger: '#ff7b7b',
    },
  },
  light: {
    name: 'light',
    mapStyle: 'https://tiles.openfreemap.org/styles/liberty',
    colors: {
      panel: 'rgba(255, 255, 255, 0.96)',
      card: '#f1f2f5',
      text: '#15171c',
      textMuted: '#5c6270',
      border: '#dfe1e6',
      accent: '#3d4ed8',
      onAccent: '#ffffff',
      success: '#18794e',
      danger: '#c62a2f',
    },
  },
};
