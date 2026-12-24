import { useEffect, useState } from 'react';

import type { TrackingMode } from '../services/sharing';
import { getMode, onModeChange } from '../services/tracking';

export function useTrackingMode() {
  const [mode, setMode] = useState<TrackingMode | null>(null);

  useEffect(() => {
    getMode().then(setMode);
    return onModeChange(setMode);
  }, []);

  return mode;
}
