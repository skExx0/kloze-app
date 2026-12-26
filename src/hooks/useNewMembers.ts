import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect } from 'react';

import type { Circle, Member } from '../services/circles';
import { showDialog } from '../services/dialogs';

export function useNewMembers(
  selfId: string,
  circle: Circle | null | undefined,
  members: Member[],
) {
  useEffect(() => {
    if (!circle || members.length === 0) return;
    const key = `known-members:${selfId}:${circle.id}`;

    AsyncStorage.getItem(key).then((stored) => {
      const known: string[] | null = stored ? JSON.parse(stored) : null;
      const joined = members.filter(({ userId }) => userId !== selfId && !known?.includes(userId));
      AsyncStorage.setItem(key, JSON.stringify(members.map(({ userId }) => userId)));
      if (known && joined.length > 0) {
        const names = joined.map(({ name }) => name).join(', ');
        showDialog(
          `Novedades en «${circle.name}»`,
          `${joined.length === 1 ? 'Ha entrado' : 'Han entrado'} ${names}. Ahora puede${joined.length === 1 ? '' : 'n'} ver tu ubicación.`,
        );
      }
    });
  }, [selfId, circle?.id, members]);
}
