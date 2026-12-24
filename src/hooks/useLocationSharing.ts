import { useEffect, useState } from 'react';

import { loadPaused } from '../services/sharing';
import {
  forgetDevice,
  pauseSharing,
  resumeSharing,
  startSharing,
  stopTracking,
} from '../services/tracking';

const RETRY_DELAY = 15_000;

interface Options {
  active: boolean;
  hasLocation: boolean;
  inCircle: boolean | null;
}

export function useLocationSharing(userId: string, { active, hasLocation, inCircle }: Options) {
  const [paused, setPaused] = useState<boolean | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!active || !inCircle || paused !== null) return;
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    loadPaused(userId)
      .then((value) => {
        if (!cancelled) setPaused(value);
      })
      .catch(() => {
        if (!cancelled) timer = setTimeout(() => setAttempt((n) => n + 1), RETRY_DELAY);
      });
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [userId, active, inCircle, paused, attempt]);

  useEffect(() => {
    if (active && hasLocation && inCircle && paused === false) startSharing(userId).catch(() => {});
  }, [userId, active, hasLocation, inCircle, paused]);

  useEffect(() => {
    if (inCircle === false) forgetDevice().catch(() => {});
    else if (paused) stopTracking().catch(() => {});
  }, [inCircle, paused]);

  const togglePaused = async () => {
    if (paused === null) return;
    if (paused) await resumeSharing(userId);
    else await pauseSharing(userId);
    setPaused(!paused);
  };

  return { paused, togglePaused };
}
