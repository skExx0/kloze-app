export interface DialogAction {
  text: string;
  style?: 'cancel' | 'destructive';
  onPress?: () => void;
}

export interface Dialog {
  title: string;
  message: string;
  actions: DialogAction[];
}

let queue: Dialog[] = [];
const listeners = new Set<() => void>();

function update(next: Dialog[]) {
  queue = next;
  listeners.forEach((listener) => listener());
}

export function showDialog(
  title: string,
  message: string,
  actions: DialogAction[] = [{ text: 'Entendido' }],
) {
  update([...queue, { title, message, actions }]);
}

export function closeDialog() {
  update(queue.slice(1));
}

export function currentDialog(): Dialog | undefined {
  return queue[0];
}

export function onDialogChange(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
