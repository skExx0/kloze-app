import { useCallback, useEffect, useMemo, useState } from 'react';

import {
  getHistoryDays,
  listHistory,
  MAX_HISTORY_DAYS,
  type HistoryEntry,
} from '../services/history';
import { buildRoute } from '../utils/route';

export function useHistory(selfId: string, enabled: boolean) {
  const [personId, setPersonId] = useState(selfId);
  const [daysAgo, setDaysAgo] = useState(0);
  const [entries, setEntries] = useState<HistoryEntry[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [keptDays, setKeptDays] = useState<number | null>(null);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;
    setEntries(null);
    setFailed(false);
    listHistory(personId, daysAgo)
      .then((rows) => {
        if (!cancelled) setEntries(rows);
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, [enabled, personId, daysAgo, version]);

  useEffect(() => {
    if (!enabled) return;
    getHistoryDays(selfId)
      .then(setKeptDays)
      .catch(() => {});
  }, [enabled, selfId, version]);

  const route = useMemo(
    () => buildRoute((entries ?? []).filter(({ type }) => type === 'point')),
    [entries],
  );

  const reload = useCallback(() => setVersion((n) => n + 1), []);

  const selectPerson = (id: string) => {
    setPersonId(id);
    setDaysAgo(0);
  };

  const oldestDay = personId === selfId ? (keptDays ?? 0) : MAX_HISTORY_DAYS;

  return {
    personId,
    selectPerson,
    daysAgo,
    setDaysAgo,
    oldestDay,
    entries,
    failed,
    route,
    keptDays,
    reload,
  };
}
