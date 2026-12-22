import { useState } from 'react';
import { Alert } from 'react-native';

import { errorMessage } from '../services/errors';

export function useAction() {
  const [busy, setBusy] = useState(false);

  const run = async (action: () => Promise<unknown>) => {
    if (busy) return;
    setBusy(true);
    try {
      await action();
    } catch (error) {
      Alert.alert('Kloze', errorMessage(error));
    } finally {
      setBusy(false);
    }
  };

  return { busy, run };
}
