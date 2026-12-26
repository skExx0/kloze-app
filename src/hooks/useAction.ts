import { useState } from 'react';

import { showDialog } from '../services/dialogs';
import { errorMessage } from '../services/errors';

export function useAction() {
  const [busy, setBusy] = useState(false);

  const run = async (action: () => Promise<unknown>) => {
    if (busy) return;
    setBusy(true);
    try {
      await action();
    } catch (error) {
      showDialog('Kloze', errorMessage(error));
    } finally {
      setBusy(false);
    }
  };

  return { busy, run };
}
