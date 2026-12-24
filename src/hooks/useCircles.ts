import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useRef, useState } from 'react';

import {
  countOwnRequests,
  listCircles,
  listMembers,
  listRequests,
  type Circle,
  type JoinRequest,
  type Member,
} from '../services/circles';

const STORAGE_KEY = 'active-circle';
const RETRY_DELAY = 15_000;

interface State {
  circles: Circle[];
  active: Circle | null;
  members: Member[];
  requests: JoinRequest[];
  pendingCount: number;
}

export function useCircles(userId: string, enabled: boolean) {
  const [state, setState] = useState<State | null>(null);
  const [failed, setFailed] = useState(false);
  const lastRequest = useRef(0);

  const reload = useCallback(
    async (preferredId?: string) => {
      const request = ++lastRequest.current;
      if (preferredId) await AsyncStorage.setItem(STORAGE_KEY, preferredId);
      const activeId = await AsyncStorage.getItem(STORAGE_KEY);
      const circles = await listCircles(userId);
      const active = circles.find(({ id }) => id === activeId) ?? circles[0] ?? null;
      const [members, requests, pendingCount] = await Promise.all([
        active ? listMembers(active.id) : [],
        active?.isOwner ? listRequests(active.id) : [],
        countOwnRequests(userId),
      ]);
      if (request !== lastRequest.current) return;
      setState({ circles, active, members, requests, pendingCount });
      setFailed(false);
    },
    [userId],
  );

  useEffect(() => {
    if (!enabled) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let cancelled = false;
    const load = () =>
      reload().catch(() => {
        if (cancelled) return;
        setFailed(true);
        timer = setTimeout(load, RETRY_DELAY);
      });
    load();
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [enabled, reload]);

  return { state, failed, reload };
}
