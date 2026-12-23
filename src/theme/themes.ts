import type { StyleSpecification } from '@maplibre/maplibre-react-native';

import { buildMapStyle } from './mapStyle';

export type ThemeName = 'white' | 'black' | 'purple';

export interface Theme {
  name: ThemeName;
  label: string;
  isDark: boolean;
  mapStyle: StyleSpecification;
  colors: {
    background: string;
    panel: string;
    glass: string;
    sheen: string;
    glassBorder: string;
    shadow: string;
    card: string;
    cardBorder: string;
    field: string;
    border: string;
    text: string;
    textMuted: string;
    accent: string;
    onAccent: string;
    ringTrack: string;
    avatarBorder: string;
    danger: string;
    logoDot: string;
  };
}

export const FONT_FAMILY = 'Bricolage Grotesque';

export const PERSON_COLORS = [
  '#e8452f',
  '#0f857d',
  '#6a35d9',
  '#b36b00',
  '#1f6fd6',
  '#c92f7d',
  '#3d7d22',
  '#8a5a3b',
];

export const themes: Record<ThemeName, Theme> = {
  white: {
    name: 'white',
    label: 'Blanco',
    isDark: false,
    mapStyle: buildMapStyle({
      land: '#ebebee',
      road: '#ffffff',
      mainRoad: '#ffffff',
      water: '#bcd6e6',
      park: '#d3e2d0',
      building: '#dfdfe4',
      label: '#54545e',
      halo: '#f7f7f9',
    }),
    colors: {
      background: '#ffffff',
      panel: 'rgba(255, 255, 255, 0.97)',
      glass: 'rgba(255, 255, 255, 0.88)',
      sheen: 'rgba(255, 255, 255, 0.4)',
      glassBorder: 'rgba(20, 20, 30, 0.1)',
      shadow: 'rgba(20, 20, 30, 0.18)',
      card: 'rgba(20, 20, 30, 0.045)',
      cardBorder: 'rgba(20, 20, 30, 0.1)',
      field: '#f1f1f4',
      border: '#d0d0d7',
      text: '#17171a',
      textMuted: '#5f5f68',
      accent: '#17171a',
      onAccent: '#ffffff',
      ringTrack: '#cdcdd4',
      avatarBorder: '#ffffff',
      danger: '#c62a2f',
      logoDot: '#e8452f',
    },
  },
  black: {
    name: 'black',
    label: 'Negro',
    isDark: true,
    mapStyle: buildMapStyle({
      land: '#1d1d20',
      road: '#46464d',
      mainRoad: '#5e5e67',
      water: '#1f3a4a',
      park: '#26332a',
      building: '#28282c',
      label: '#d0d0d6',
      halo: '#121214',
    }),
    colors: {
      background: '#111113',
      panel: 'rgba(16, 16, 18, 0.97)',
      glass: 'rgba(22, 22, 25, 0.88)',
      sheen: 'rgba(255, 255, 255, 0.13)',
      glassBorder: 'rgba(255, 255, 255, 0.22)',
      shadow: 'rgba(0, 0, 0, 0.4)',
      card: 'rgba(255, 255, 255, 0.08)',
      cardBorder: 'rgba(255, 255, 255, 0.16)',
      field: '#26262a',
      border: '#4a4a52',
      text: '#ffffff',
      textMuted: '#b0b0b8',
      accent: '#ffffff',
      onAccent: '#17171a',
      ringTrack: '#55555e',
      avatarBorder: '#17171a',
      danger: '#ff8a85',
      logoDot: '#ff6a55',
    },
  },
  purple: {
    name: 'purple',
    label: 'Morado',
    isDark: true,
    mapStyle: buildMapStyle({
      land: '#33265a',
      road: '#5a4a8c',
      mainRoad: '#7461ad',
      water: '#1d4f7c',
      park: '#2c4a60',
      building: '#3b2d66',
      label: '#dacff5',
      halo: '#281c49',
    }),
    colors: {
      background: '#281b4e',
      panel: 'rgba(40, 27, 78, 0.97)',
      glass: 'rgba(48, 33, 92, 0.88)',
      sheen: 'rgba(255, 255, 255, 0.13)',
      glassBorder: 'rgba(214, 198, 255, 0.28)',
      shadow: 'rgba(20, 10, 50, 0.35)',
      card: 'rgba(255, 255, 255, 0.08)',
      cardBorder: 'rgba(214, 198, 255, 0.2)',
      field: '#3b2c66',
      border: '#5f4e90',
      text: '#f8f4ff',
      textMuted: '#bdaee0',
      accent: '#ffc542',
      onAccent: '#2a1a4a',
      ringTrack: '#5a4a8c',
      avatarBorder: '#ffffff',
      danger: '#ff9d96',
      logoDot: '#ffc542',
    },
  },
};
