import { StyleSheet, Text, View } from 'react-native';

import { Button } from '../components/Button';
import { useAction } from '../hooks/useAction';
import { signOut } from '../services/auth';
import { useTheme } from '../theme/ThemeProvider';

interface Props {
  userId: string;
  onOpenPermissions: () => void;
}

export function SettingsPanel({ userId, onOpenPermissions }: Props) {
  const { theme, setTheme } = useTheme();
  const { busy, run } = useAction();

  return (
    <>
      <Text style={[styles.heading, { color: theme.colors.textMuted }]}>Tema</Text>
      <View style={styles.row}>
        {(['dark', 'light'] as const).map((name) => (
          <View key={name} style={styles.option}>
            <Button
              label={name === 'dark' ? 'Oscuro' : 'Claro'}
              variant={theme.name === name ? 'primary' : 'secondary'}
              onPress={() => setTheme(name)}
            />
          </View>
        ))}
      </View>
      <Text style={[styles.heading, { color: theme.colors.textMuted }]}>Privacidad</Text>
      <Button label="Permisos de ubicación y batería" variant="secondary" onPress={onOpenPermissions} />
      <Text style={[styles.heading, { color: theme.colors.textMuted }]}>Cuenta</Text>
      <Text style={{ color: theme.colors.textMuted }}>
        Al cerrar sesión se borra tu última ubicación.
      </Text>
      <Button
        label="Cerrar sesión"
        variant="danger"
        disabled={busy}
        onPress={() => run(() => signOut(userId))}
      />
    </>
  );
}

const styles = StyleSheet.create({
  heading: { fontSize: 13, fontWeight: '600' },
  row: { flexDirection: 'row', gap: 10 },
  option: { flex: 1 },
});
