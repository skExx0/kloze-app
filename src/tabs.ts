import type { ComponentProps } from 'react';
import type Ionicons from '@expo/vector-icons/Ionicons';

export type TabId = 'map' | 'zones' | 'history' | 'circle' | 'settings';

export const TABS: { id: TabId; label: string; icon: ComponentProps<typeof Ionicons>['name'] }[] = [
  { id: 'map', label: 'Mapa', icon: 'map' },
  { id: 'zones', label: 'Zonas', icon: 'shield-checkmark' },
  { id: 'history', label: 'Historial', icon: 'time' },
  { id: 'circle', label: 'Círculo', icon: 'people' },
  { id: 'settings', label: 'Ajustes', icon: 'settings' },
];
