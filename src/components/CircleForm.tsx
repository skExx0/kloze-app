import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { useAction } from '../hooks/useAction';
import { createCircle, joinCircle } from '../services/circles';
import { showDialog } from '../services/dialogs';
import { Button } from './Button';
import { Field } from './Field';

export function CircleForm({ onDone }: { onDone: (circleId: string | null) => Promise<void> }) {
  const { busy, run } = useAction();
  const [joining, setJoining] = useState(true);
  const [memberName, setMemberName] = useState('');
  const [value, setValue] = useState('');

  const switchTo = (next: boolean) => {
    setJoining(next);
    setValue('');
  };

  const submit = () =>
    run(async () => {
      const circleId = await (joining ? joinCircle : createCircle)(value, memberName);
      if (!circleId) {
        showDialog('Solicitud enviada', 'Entrarás cuando quien administra el círculo la apruebe.');
      }
      await onDone(circleId);
    });

  return (
    <>
      <View style={styles.row}>
        <View style={styles.option}>
          <Button
            label="Unirme"
            variant={joining ? 'primary' : 'secondary'}
            onPress={() => switchTo(true)}
          />
        </View>
        <View style={styles.option}>
          <Button
            label="Crear"
            variant={joining ? 'secondary' : 'primary'}
            onPress={() => switchTo(false)}
          />
        </View>
      </View>
      <Field
        key={joining ? 'code' : 'name'}
        placeholder={joining ? 'Código de invitación' : 'Nombre del círculo'}
        value={value}
        onChangeText={setValue}
        autoCapitalize={joining ? 'characters' : 'sentences'}
        autoCorrect={!joining}
        maxLength={40}
      />
      <Field
        placeholder="Tu nombre en este círculo"
        value={memberName}
        onChangeText={setMemberName}
        maxLength={30}
      />
      <Button
        label={joining ? 'Unirme al círculo' : 'Crear círculo'}
        disabled={busy || !value.trim() || !memberName.trim()}
        onPress={submit}
      />
    </>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 10 },
  option: { flex: 1 },
});
