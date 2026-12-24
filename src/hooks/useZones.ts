import { useCallback, useEffect, useState } from 'react';

import type { Circle } from '../services/circles';
import { syncZones } from '../services/tracking';
import { listTodayActivity, listZones, type Zone, type ZoneActivity } from '../services/zones';

export function useZones(
  circles: Circle[] | undefined,
  activeId: string | undefined,
  { enabled, showActivity }: { enabled: boolean; showActivity: boolean },
) {
  const [all, setAll] = useState<Zone[]>([]);
  const [activity, setActivity] = useState<ZoneActivity[]>([]);
  const circleIds = circles?.map(({ id }) => id).join(',');

  const reload = useCallback(async () => {
    if (circleIds === undefined) return;
    const zones = circleIds ? await listZones(circleIds.split(',')) : [];
    setAll(zones);
    await syncZones(zones);
  }, [circleIds]);

  useEffect(() => {
    if (enabled) reload().catch(() => {});
  }, [enabled, reload]);

  const zones = all.filter(({ circleId }) => circleId === activeId);
  const zoneIds = zones.map(({ id }) => id).join(',');

  useEffect(() => {
    if (!enabled || !showActivity) return;
    let cancelled = false;
    listTodayActivity(zoneIds ? zoneIds.split(',') : [])
      .then((rows) => {
        if (!cancelled) setActivity(rows);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [enabled, showActivity, zoneIds]);

  return { zones, activity, reload };
}
