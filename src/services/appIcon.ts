import { getAppIconName, setAlternateAppIcon } from 'expo-alternate-app-icons';

import type { ThemeName } from '../theme/themes';

const ICONS = { white: null, black: 'Black', purple: 'Purple' } as const;

export function appIconMatches(themeName: ThemeName) {
  return getAppIconName() === ICONS[themeName];
}

export async function setAppIcon(themeName: ThemeName) {
  await setAlternateAppIcon(ICONS[themeName]);
}
