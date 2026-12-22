import { useEffect, useState } from 'react';

import { loadPaused, pauseSharing, resumeSharing, watchAndShare } from '../services/locations';

const RETRY_DELAY = 15_000;

export function useLocationSharing(userId: string, enabled: boolean) {
  const [paused, setPaused] = useState<boolean | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!enabled || paused !== null) return;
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
  }, [userId, enabled, paused, attempt]);

  useEffect(() => {
    if (enabled && paused === false) return watchAndShare(userId);
  }, [userId, enabled, paused]);

  const togglePaused = async () => {
    if (paused === null) return;
    if (paused) await resumeSharing(userId);
    else await pauseSharing(userId);
    setPaused(!paused);
  };

  return { paused, togglePaused };
}
