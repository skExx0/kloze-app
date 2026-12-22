import { StyleSheet, Text, View } from 'react-native';

import { Button } from '../components/Button';
import { useTheme } from '../theme/ThemeProvider';

export function SettingsPanel({ onOpenPermissions }: { onOpenPermissions: () => void }) {
  const { theme, setTheme } = useTheme();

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
    </>
  );
}

const styles = StyleSheet.create({
  heading: { fontSize: 13, fontWeight: '600' },
  row: { flexDirection: 'row', gap: 10 },
  option: { flex: 1 },
});
