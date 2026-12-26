import { useEffect, useSyncExternalStore } from 'react';
import { BackHandler, Keyboard, Pressable, StyleSheet, View } from 'react-native';

import { closeDialog, currentDialog, onDialogChange, type DialogAction } from '../services/dialogs';
import { useTheme } from '../theme/ThemeProvider';
import { Button } from './Button';
import { Glass } from './Glass';
import { Text } from './Text';

export function DialogHost() {
  const { theme } = useTheme();
  const dialog = useSyncExternalStore(onDialogChange, currentDialog);

  useEffect(() => {
    if (!dialog) return;
    Keyboard.dismiss();
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      closeDialog();
      return true;
    });
    return () => subscription.remove();
  }, [dialog]);

  if (!dialog) return null;

  const press = ({ onPress }: DialogAction) => {
    closeDialog();
    onPress?.();
  };
  const actions = [
    ...dialog.actions.filter(({ style }) => style !== 'cancel'),
    ...dialog.actions.filter(({ style }) => style === 'cancel'),
  ];

  return (
    <View style={styles.root} accessibilityViewIsModal>
      <Pressable
        style={styles.backdrop}
        onPress={closeDialog}
        accessibilityRole="button"
        accessibilityLabel="Cerrar aviso"
      />
      <Glass radius={28} opaque style={styles.dialog}>
        <Text style={styles.title} accessibilityRole="header" accessibilityLiveRegion="assertive">
          {dialog.title}
        </Text>
        <Text style={[styles.message, { color: theme.colors.textMuted }]}>{dialog.message}</Text>
        <View style={styles.actions}>
          {actions.map((action) => (
            <Button
              key={action.text}
              label={action.text}
              variant={
                action.style === 'cancel'
                  ? 'secondary'
                  : action.style === 'destructive'
                    ? 'danger'
                    : 'primary'
              }
              onPress={() => press(action)}
            />
          ))}
        </View>
      </Glass>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { ...StyleSheet.absoluteFill, justifyContent: 'center', padding: 28 },
  backdrop: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(0, 0, 0, 0.55)' },
  dialog: { width: '100%', maxWidth: 420, alignSelf: 'center', padding: 24, gap: 10 },
  title: { fontSize: 22, fontWeight: '800', letterSpacing: -0.3 },
  message: { fontSize: 16, lineHeight: 23 },
  actions: { gap: 10, marginTop: 12 },
});
