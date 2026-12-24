import Ionicons from '@expo/vector-icons/Ionicons';
import { useCallback, useEffect, useState } from 'react';
import { AppState, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '../components/Button';
import { Text } from '../components/Text';
import {
  getPermissionStatus,
  NEEDS_NOTIFICATIONS,
  requestBackgroundLocation,
  requestForegroundLocation,
  requestIgnoreBatteryOptimizations,
  requestNotifications,
  type PermissionStatus,
} from '../services/permissions';
import { useTheme } from '../theme/ThemeProvider';

export function PermissionsScreen({ onClose }: { onClose: () => void }) {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const [status, setStatus] = useState<PermissionStatus>();

  const refresh = useCallback(() => {
    getPermissionStatus().then(setStatus);
  }, []);

  useEffect(() => {
    refresh();
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') refresh();
    });
    return () => subscription.remove();
  }, [refresh]);

  const steps = [
    {
      title: 'Ubicación',
      description: 'Para situarte en el mapa. Elige la ubicación precisa.',
      done: status?.foreground,
      request: requestForegroundLocation,
      enabled: true,
    },
    {
      title: 'Ubicación en segundo plano',
      description:
        'Kloze recogerá tu ubicación incluso con la app cerrada o sin usar, para compartirla con tu círculo y avisar de entradas y salidas de zonas. En Android elige «Permitir todo el tiempo».',
      done: status?.background,
      request: requestBackgroundLocation,
      enabled: status?.foreground,
    },
    ...(NEEDS_NOTIFICATIONS
      ? [
          {
            title: 'Notificación',
            description:
              'Mientras compartes, Kloze muestra una notificación fija para que siempre sepas que te ven. No se usa para nada más.',
            done: status?.notifications,
            request: requestNotifications,
            enabled: true,
          },
        ]
      : []),
    ...(Platform.OS === 'android'
      ? [
          {
            title: 'Sin optimización de batería',
            description:
              'Evita que Android detenga Kloze en segundo plano. El consumo depende del perfil de rastreo, no de este permiso.',
            done: status?.batteryUnrestricted,
            request: requestIgnoreBatteryOptimizations,
            enabled: true,
          },
        ]
      : []),
  ];

  return (
    <ScrollView
      style={[StyleSheet.absoluteFill, { backgroundColor: theme.colors.background }]}
      contentContainerStyle={[
        styles.content,
        { paddingTop: insets.top + 24, paddingBottom: insets.bottom + 24 },
      ]}
    >
      <Text style={styles.title}>Antes de empezar</Text>
      <Text style={[styles.text, { color: theme.colors.textMuted }]}>
        Sin anuncios y sin venta de datos. Puedes cambiar estos permisos cuando quieras.
      </Text>

      {steps.map((step) => (
        <View
          key={step.title}
          style={[
            styles.card,
            { backgroundColor: theme.colors.card, borderColor: theme.colors.cardBorder },
          ]}
        >
          <View style={styles.cardHeader}>
            <Ionicons
              name={step.done ? 'checkmark-circle' : 'ellipse-outline'}
              size={22}
              color={step.done ? theme.colors.accent : theme.colors.textMuted}
            />
            <Text style={styles.cardTitle}>{step.title}</Text>
          </View>
          <Text style={[styles.text, { color: theme.colors.textMuted }]}>{step.description}</Text>
          {!step.done && (
            <Button
              label="Permitir"
              disabled={!step.enabled}
              onPress={() => step.request().then(refresh)}
            />
          )}
        </View>
      ))}

      <Button
        label={status && steps.every((step) => step.done) ? 'Continuar' : 'Ahora no'}
        variant="secondary"
        onPress={onClose}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: 20, gap: 14 },
  title: { fontSize: 34, fontWeight: '800', letterSpacing: -0.5 },
  text: { fontSize: 15, lineHeight: 21 },
  card: { borderRadius: 24, borderWidth: 1, padding: 18, gap: 12 },
  cardHeader: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  cardTitle: { flex: 1, fontSize: 18, fontWeight: '700' },
});
