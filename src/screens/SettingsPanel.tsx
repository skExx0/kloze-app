import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Button } from '../components/Button';
import { ChangePasswordForm } from '../components/ChangePasswordForm';
import { Text } from '../components/Text';
import { TrackingModePicker } from '../components/TrackingModePicker';
import { useAction } from '../hooks/useAction';
import { appIconMatches, setAppIcon } from '../services/appIcon';
import { deleteAccount, signOut, signOutOthers } from '../services/auth';
import { showDialog } from '../services/dialogs';
import { isScreenHidden, setScreenHidden } from '../services/screenPrivacy';
import { useTheme } from '../theme/ThemeProvider';
import { themes, type ThemeName } from '../theme/themes';

interface Props {
  userId: string;
  lockEnabled: boolean;
  onToggleLock: () => Promise<void>;
  onOpenPermissions: () => void;
}

export function SettingsPanel({ userId, lockEnabled, onToggleLock, onOpenPermissions }: Props) {
  const { theme, setTheme } = useTheme();
  const { busy, run } = useAction();
  const [changingPassword, setChangingPassword] = useState(false);
  const [screenHidden, setHidden] = useState<boolean | null>(null);

  useEffect(() => {
    isScreenHidden().then(setHidden);
  }, []);

  const chooseTheme = (name: ThemeName) => {
    setTheme(name);
    if (appIconMatches(name)) return;
    showDialog(
      'Cambiar también el icono',
      'Para cambiar el icono del teléfono, Android cierra la app. Vuelve a abrirla después.',
      [
        { text: 'Solo los colores', style: 'cancel' },
        { text: 'Cambiar icono', onPress: () => run(() => setAppIcon(name)) },
      ],
    );
  };

  const closeOthers = () =>
    run(async () => {
      await signOutOthers();
      showDialog(
        'Sesiones cerradas',
        'Tus otros dispositivos dejarán de tener acceso en una hora como mucho.',
      );
    });

  const confirmDelete = () =>
    showDialog(
      'Borrar mi cuenta',
      'Se borrarán tu cuenta, tu ubicación y tu historial. Los círculos que administras pasarán a otra persona, o se borrarán si estás a solas. No se puede deshacer.',
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Borrar', style: 'destructive', onPress: () => run(deleteAccount) },
      ],
    );

  return (
    <>
      <Text style={[styles.heading, { color: theme.colors.textMuted }]}>Tema</Text>
      <View style={styles.row}>
        {Object.values(themes).map(({ name, label, colors }) => (
          <Pressable
            key={name}
            onPress={() => chooseTheme(name)}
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
      <Text style={[styles.heading, { color: theme.colors.textMuted }]}>Rastreo</Text>
      <TrackingModePicker />
      <Text style={[styles.heading, { color: theme.colors.textMuted }]}>Privacidad</Text>
      <Button
        label="Permisos de ubicación y batería"
        variant="secondary"
        onPress={onOpenPermissions}
      />
      <Button
        label={lockEnabled ? 'Quitar bloqueo con huella o PIN' : 'Bloquear con huella o PIN'}
        icon={lockEnabled ? 'lock-open' : 'lock-closed'}
        variant="secondary"
        disabled={busy}
        onPress={() => run(onToggleLock)}
      />
      <Button
        label={screenHidden ? 'Permitir capturas de pantalla' : 'Bloquear capturas de pantalla'}
        icon={screenHidden ? 'eye' : 'eye-off'}
        variant="secondary"
        disabled={busy || screenHidden === null}
        onPress={() =>
          run(async () => {
            await setScreenHidden(!screenHidden);
            setHidden(!screenHidden);
          })
        }
      />
      <Text style={[styles.heading, { color: theme.colors.textMuted }]}>Cuenta</Text>
      {changingPassword ? (
        <ChangePasswordForm onDone={() => setChangingPassword(false)} />
      ) : (
        <Button
          label="Cambiar contraseña"
          icon="key"
          variant="secondary"
          onPress={() => setChangingPassword(true)}
        />
      )}
      <Button
        label="Cerrar sesión en otros móviles"
        icon="phone-portrait"
        variant="secondary"
        disabled={busy}
        onPress={closeOthers}
      />
      <Text style={{ color: theme.colors.textMuted }}>
        Al cerrar sesión se borra tu última ubicación.
      </Text>
      <Button
        label="Cerrar sesión"
        variant="secondary"
        disabled={busy}
        onPress={() => run(() => signOut(userId))}
      />
      <Button label="Borrar mi cuenta" variant="danger" disabled={busy} onPress={confirmDelete} />
    </>
  );
}

const styles = StyleSheet.create({
  heading: { fontSize: 15, fontWeight: '600', marginTop: 6 },
  row: { flexDirection: 'row', gap: 10 },
  option: { flex: 1, alignItems: 'center', gap: 8, padding: 14, borderRadius: 22, borderWidth: 2 },
  swatch: { width: 28, height: 28, borderRadius: 14 },
});
