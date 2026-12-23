import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button } from '../components/Button';
import { Logo } from '../components/Logo';
import { Text } from '../components/Text';
import { useAction } from '../hooks/useAction';
import { useTheme } from '../theme/ThemeProvider';

export function LockScreen({ onUnlock }: { onUnlock: () => Promise<void> }) {
  const { theme } = useTheme();
  const { busy, run } = useAction();

  useEffect(() => {
    run(onUnlock);
  }, []);

  return (
    <View style={[styles.root, { backgroundColor: theme.colors.background }]}>
      <Logo size={96} />
      <Text style={styles.title}>Kloze está bloqueada</Text>
      <Button label="Desbloquear" icon="lock-open" disabled={busy} onPress={() => run(onUnlock)} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    gap: 24,
  },
  title: { fontSize: 30, fontWeight: '800', letterSpacing: -0.5, textAlign: 'center' },
});
