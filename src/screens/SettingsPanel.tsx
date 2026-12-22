import { Pressable, StyleSheet, View } from 'react-native';

import { Button } from '../components/Button';
import { Text } from '../components/Text';
import { useAction } from '../hooks/useAction';
import { signOut } from '../services/auth';
import { useTheme } from '../theme/ThemeProvider';
import { themes } from '../theme/themes';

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
        {Object.values(themes).map(({ name, label, colors }) => (
          <Pressable
            key={name}
            onPress={() => setTheme(name)}
            accessibilityRole="radio"
            accessibilityState={{ checked: theme.name === name }}
            style={[
              styles.option,
              {
                backgroundColor: colors.background,
                borderColor: theme.name === name ? theme.colors.accent : theme.colors.border,
              },
            ]}
          >
            <View style={[styles.swatch, { backgroundColor: colors.accent }]} />
            <Text style={{ color: colors.text, fontWeight: '700' }}>{label}</Text>
          </Pressable>
        ))}
      </View>
      <Text style={[styles.heading, { color: theme.colors.textMuted }]}>Privacidad</Text>
      <Button
        label="Permisos de ubicación y batería"
        variant="secondary"
        onPress={onOpenPermissions}
      />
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
  heading: { fontSize: 15, fontWeight: '600', marginTop: 6 },
  row: { flexDirection: 'row', gap: 10 },
  option: { flex: 1, alignItems: 'center', gap: 8, padding: 14, borderRadius: 22, borderWidth: 2 },
  swatch: { width: 28, height: 28, borderRadius: 14 },
});
