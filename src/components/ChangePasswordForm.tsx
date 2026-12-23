import { useEffect, useState } from 'react';
import { Alert } from 'react-native';

import { useAction } from '../hooks/useAction';
import { changePassword, getEmail } from '../services/auth';
import { isStrongPassword } from '../services/passwordRules';
import { Button } from './Button';
import { PasswordChecklist } from './PasswordChecklist';
import { PasswordField } from './PasswordField';

export function ChangePasswordForm({ onDone }: { onDone: () => void }) {
  const { busy, run } = useAction();
  const [email, setEmail] = useState('');
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');

  useEffect(() => {
    getEmail().then(setEmail);
  }, []);

  const submit = () =>
    run(async () => {
      await changePassword(email, current, next);
      Alert.alert('Contraseña cambiada', 'Se ha cerrado la sesión en tus otros dispositivos.');
      onDone();
    });

  return (
    <>
      <PasswordField
        placeholder="Contraseña actual"
        value={current}
        onChangeText={setCurrent}
        autoComplete="current-password"
      />
      <PasswordField
        placeholder="Contraseña nueva"
        value={next}
        onChangeText={setNext}
        autoComplete="new-password"
      />
      <PasswordChecklist password={next} email={email} />
      <Button
        label="Guardar contraseña"
        disabled={busy || !email || !current || !isStrongPassword(next, email)}
        onPress={submit}
      />
      <Button label="Cancelar" variant="secondary" disabled={busy} onPress={onDone} />
    </>
  );
}
