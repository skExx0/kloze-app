import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect } from 'react';

import type { Circle } from '../services/circles';
import { showDialog } from '../services/dialogs';

const REMINDER_INTERVAL = 7 * 24 * 60 * 60_000;

export function useSharingReminder(
  userId: string,
  circles: Circle[] | undefined,
  sharing: boolean,
  onReview: () => void,
) {
  useEffect(() => {
    if (!circles?.length || !sharing) return;
    const key = `last-sharing-reminder:${userId}`;

    AsyncStorage.getItem(key).then((stored) => {
      if (stored && Date.now() - Number(stored) < REMINDER_INTERVAL) return;
      AsyncStorage.setItem(key, String(Date.now()));
      if (!stored) return;
      showDialog(
        'Estás compartiendo tu ubicación',
        `Te ven en: ${circles.map(({ name }) => name).join(', ')}. ¿Sigue siendo lo que quieres?`,
        [
          { text: 'Revisar', onPress: onReview },
          { text: 'Sí, todo bien', style: 'cancel' },
        ],
      );
    });
  }, [userId, circles, sharing]);
}
