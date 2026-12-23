import { getAppIconName, setAlternateAppIcon } from 'expo-alternate-app-icons';
import { useEffect } from 'react';

import type { ThemeName } from '../theme/themes';

const ICONS = { white: null, black: 'Black', purple: 'Purple' } as const;

export function useAppIcon(themeName: ThemeName, appActive: boolean) {
  useEffect(() => {
    if (appActive) return;
    const icon = ICONS[themeName];
    if (getAppIconName() !== icon) setAlternateAppIcon(icon).catch(() => {});
  }, [themeName, appActive]);
}
