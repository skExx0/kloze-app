import { useCallback, useEffect, useRef, useState } from 'react';

import { isLockEnabled, setLockEnabled, unlock } from '../services/appLock';

const GRACE_PERIOD = 30_000;

export function useAppLock(appActive: boolean) {
  const [enabled, setEnabled] = useState<boolean | null>(null);
  const [locked, setLocked] = useState(true);
  const leftAt = useRef<number | null>(null);

  useEffect(() => {
    isLockEnabled()
      .catch(() => false)
      .then((value) => {
        setEnabled(value);
        setLocked(value);
      });
  }, []);

  useEffect(() => {
    if (!appActive) {
      leftAt.current = Date.now();
      return;
    }
    if (enabled && leftAt.current !== null && Date.now() - leftAt.current > GRACE_PERIOD) {
      setLocked(true);
    }
    leftAt.current = null;
  }, [appActive, enabled]);

  const tryUnlock = useCallback(async () => {
    if (await unlock()) setLocked(false);
  }, []);

  const toggle = async () => setEnabled(await setLockEnabled(!enabled));

  return { enabled, locked, tryUnlock, toggle };
}
