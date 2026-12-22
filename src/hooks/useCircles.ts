import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useRef, useState } from 'react';

import { listCircles, listMembers, type Circle, type Member } from '../services/circles';

const STORAGE_KEY = 'active-circle';

interface State {
  circles: Circle[];
  active: Circle | null;
  members: Member[];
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
      const members = active ? await listMembers(active.id) : [];
      if (request !== lastRequest.current) return;
      setState({ circles, active, members });
      setFailed(false);
    },
    [userId],
  );

  useEffect(() => {
    if (enabled) reload().catch(() => setFailed(true));
  }, [enabled, reload]);

  return { state, failed, reload };
}
