import { useEffect, useState } from 'react';

import { watchHeading } from '../services/heading';

const MIN_TURN = 4;

function turnBetween(a: number, b: number) {
  const difference = Math.abs(a - b) % 360;
  return Math.min(difference, 360 - difference);
}

export function useHeading() {
  const [heading, setHeading] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;
    let stop: (() => void) | undefined;
    watchHeading((degrees) => {
      if (cancelled) return;
      setHeading((current) =>
        current === null || turnBetween(current, degrees) >= MIN_TURN ? degrees : current,
      );
    })
      .then((unsubscribe) => {
        if (cancelled) unsubscribe();
        else stop = unsubscribe;
      })
      .catch(() => {});
    return () => {
      cancelled = true;
      stop?.();
    };
  }, []);

  return heading;
}
