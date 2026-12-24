import Ionicons from '@expo/vector-icons/Ionicons';
import { Linking, Platform, Pressable, StyleSheet, View } from 'react-native';

import { useAction } from '../hooks/useAction';
import type { MemberLocation } from '../services/locations';
import { useTheme } from '../theme/ThemeProvider';
import { Avatar } from './Avatar';
import { Button } from './Button';
import { Glass } from './Glass';
import { memberStatus } from './memberStatus';
import { Text } from './Text';

interface Props {
  name: string;
  index: number;
  location: MemberLocation;
  onClose: () => void;
}

export function MemberCard({ name, index, location, onClose }: Props) {
  const { theme } = useTheme();
  const { busy, run } = useAction();
  const { lat, lng, battery, is_charging } = location;
  const muted = { color: theme.colors.textMuted };

  const openDirections = () =>
    Linking.openURL(
      Platform.OS === 'ios' ? `maps:?daddr=${lat},${lng}` : `geo:${lat},${lng}?q=${lat},${lng}`,
    );

  return (
    <Glass radius={30} opaque style={styles.card}>
      <View style={styles.row}>
        <Avatar name={name} index={index} size={60} battery={battery} />
        <View style={styles.info}>
          <Text numberOfLines={1} style={styles.name}>
            {name}
          </Text>
          <Text style={muted}>{memberStatus(location)}</Text>
          {location.approximate && <Text style={muted}>Ubicación aproximada</Text>}
          {battery !== null && (
            <Text style={muted}>
              Batería al {battery} %{is_charging && ', cargando'}
            </Text>
          )}
        </View>
        <Pressable
          onPress={onClose}
          hitSlop={12}
          accessibilityRole="button"
          accessibilityLabel="Cerrar"
        >
          <Ionicons name="close" size={26} color={theme.colors.textMuted} />
        </Pressable>
      </View>
      {!location.approximate && (
        <Button
          label="Cómo llegar"
          icon="navigate"
          disabled={busy}
          onPress={() => run(openDirections)}
        />
      )}
    </Glass>
  );
}

const styles = StyleSheet.create({
  card: { padding: 16, gap: 14 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  info: { flex: 1 },
  name: { fontSize: 22, fontWeight: '800' },
});
