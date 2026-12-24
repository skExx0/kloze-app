import type Ionicons from '@expo/vector-icons/Ionicons';
import type { ComponentProps } from 'react';

import { useAction } from '../hooks/useAction';
import { useTrackingMode } from '../hooks/useTrackingMode';
import type { TrackingMode } from '../services/sharing';
import { setMode } from '../services/tracking';
import { OptionRow } from './OptionRow';

const MODES: {
  id: TrackingMode;
  label: string;
  description: string;
  icon: ComponentProps<typeof Ionicons>['name'];
}[] = [
  {
    id: 'eco',
    label: 'Eco',
    description: 'Gasta lo mínimo. Tu posición puede llegar con bastante retraso.',
    icon: 'leaf',
  },
  {
    id: 'balanced',
    label: 'Equilibrado',
    description: 'Se actualiza cada minuto y medio mientras te mueves.',
    icon: 'speedometer',
  },
  {
    id: 'realtime',
    label: 'Tiempo real',
    description:
      'Cada 10 segundos. Gasta más: vuelve a Equilibrado tras una hora o con menos del 15 % de batería.',
    icon: 'navigate',
  },
];

export function TrackingModePicker() {
  const { busy, run } = useAction();
  const current = useTrackingMode();

  return MODES.map(({ id, label, description, icon }) => (
    <OptionRow
      key={id}
      icon={icon}
      title={label}
      description={description}
      selected={id === current}
      disabled={busy || id === current}
      onPress={() => run(() => setMode(id))}
    />
  ));
}
