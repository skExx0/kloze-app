import { useEffect, useState } from 'react';

import type { Member } from '../services/circles';
import { fetchLocations, subscribeToCircle, type MemberLocation } from '../services/locations';

export type LocationsByUser = Record<string, MemberLocation>;

export function useCircleLocations(
  circleId: string | undefined,
  members: Member[],
  { live, visible }: { live: boolean; visible: boolean },
) {
  const [locations, setLocations] = useState<LocationsByUser>({});
  const memberIds = members.map(({ userId }) => userId).join(',');

  useEffect(() => {
    if (!circleId || !memberIds || !visible) return;
    const userIds = memberIds.split(',');
    let cancelled = false;

    const refresh = () =>
      fetchLocations(userIds)
        .then((rows) => {
          if (!cancelled) setLocations(Object.fromEntries(rows.map((row) => [row.user_id, row])));
        })
        .catch(() => {});

    refresh();
    const unsubscribe = live
      ? subscribeToCircle(
          circleId,
          userIds,
          (row) => setLocations((current) => ({ ...current, [row.user_id]: row })),
          refresh,
        )
      : undefined;

    return () => {
      cancelled = true;
      unsubscribe?.();
    };
  }, [circleId, memberIds, live, visible]);

  return locations;
}
