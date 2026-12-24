import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { useAction } from '../hooks/useAction';
import { useTheme } from '../theme/ThemeProvider';
import { Button } from './Button';
import { Field } from './Field';
import { Glass } from './Glass';
import { Text } from './Text';

const RADIUS_OPTIONS = [100, 200, 500];

interface Props {
  radius: number;
  onRadiusChange: (radius: number) => void;
  onSave: (name: string) => Promise<void>;
  onCancel: () => void;
}

export function ZoneEditor({ radius, onRadiusChange, onSave, onCancel }: Props) {
  const { theme } = useTheme();
  const { busy, run } = useAction();
  const [name, setName] = useState('');

  return (
    <Glass radius={30} opaque style={styles.card}>
      <Text style={styles.title}>Nueva zona</Text>
      <Text style={{ color: theme.colors.textMuted }}>Mueve el mapa para colocar el círculo.</Text>
      <Field
        placeholder="Nombre, como Casa o Clase"
        value={name}
        onChangeText={setName}
        maxLength={40}
      />
      <View style={styles.row}>
        {RADIUS_OPTIONS.map((option) => (
          <View key={option} style={styles.option}>
            <Button
              label={`${option} m`}
              variant={option === radius ? 'primary' : 'secondary'}
              onPress={() => onRadiusChange(option)}
            />
          </View>
        ))}
      </View>
      <View style={styles.row}>
        <View style={styles.option}>
          <Button label="Cancelar" variant="secondary" disabled={busy} onPress={onCancel} />
        </View>
        <View style={styles.option}>
          <Button
            label="Guardar"
            disabled={busy || !name.trim()}
            onPress={() => run(() => onSave(name))}
          />
        </View>
      </View>
    </Glass>
  );
}

const styles = StyleSheet.create({
  card: { padding: 16, gap: 12 },
  title: { fontSize: 22, fontWeight: '800' },
  row: { flexDirection: 'row', gap: 8 },
  option: { flex: 1 },
});
