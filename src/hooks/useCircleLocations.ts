import { useEffect, useState } from 'react';

import type { Member } from '../services/circles';
import { fetchLocations, subscribeToCircle, type MemberLocation } from '../services/locations';

export type LocationsByUser = Record<string, MemberLocation>;

export function useCircleLocations(
  selfId: string,
  circleId: string | undefined,
  members: Member[],
  { live, visible }: { live: boolean; visible: boolean },
) {
  const [locations, setLocations] = useState<LocationsByUser>({});
  const idsWhere = (keep: (member: Member) => boolean) =>
    members
      .filter(keep)
      .map(({ userId }) => userId)
      .join(',');
  const exactIds = idsWhere(({ userId, sharesExact }) => sharesExact || userId === selfId);
  const approximateIds = idsWhere(({ userId, sharesExact }) => !sharesExact && userId !== selfId);

  useEffect(() => {
    if (!circleId || !(exactIds || approximateIds) || !visible) return;
    const source = {
      exact: exactIds ? exactIds.split(',') : [],
      approximate: approximateIds ? approximateIds.split(',') : [],
    };
    let cancelled = false;

    const refresh = () =>
      fetchLocations(source)
        .then((rows) => {
          if (!cancelled) setLocations(Object.fromEntries(rows.map((row) => [row.user_id, row])));
        })
        .catch(() => {});

    refresh();
    const unsubscribe = live
      ? subscribeToCircle(
          circleId,
          source,
          (row) => setLocations((current) => ({ ...current, [row.user_id]: row })),
          refresh,
        )
      : undefined;

    return () => {
      cancelled = true;
      unsubscribe?.();
    };
  }, [circleId, exactIds, approximateIds, live, visible]);

  return locations;
}
