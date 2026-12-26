import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet, View } from 'react-native';

import { Button } from '../components/Button';
import { Text } from '../components/Text';
import { useAction } from '../hooks/useAction';
import type { LocationsByUser } from '../hooks/useCircleLocations';
import type { Member } from '../services/circles';
import { showDialog } from '../services/dialogs';
import { deleteZone, type Zone, type ZoneActivity } from '../services/zones';
import { useTheme } from '../theme/ThemeProvider';
import { distanceMeters } from '../utils/geo';

interface Props {
  selfId: string;
  members: Member[];
  locations: LocationsByUser;
  zones: Zone[];
  activity: ZoneActivity[];
  onAdd: () => void;
  onOpen: (zone: Zone) => void;
  onChanged: () => Promise<void>;
}

export function ZonesPanel({
  selfId,
  members,
  locations,
  zones,
  activity,
  onAdd,
  onOpen,
  onChanged,
}: Props) {
  const { theme } = useTheme();
  const { busy, run } = useAction();
  const muted = { color: theme.colors.textMuted };

  const nameOf = (userId: string) =>
    userId === selfId ? 'Tú' : members.find((member) => member.userId === userId)?.name;

  const peopleIn = (zone: Zone) =>
    members
      .filter(({ userId }) => {
        const location = locations[userId];
        return (
          location?.lat != null &&
          !location.approximate &&
          location.lng != null &&
          distanceMeters({ lat: location.lat, lng: location.lng }, zone) <= zone.radius
        );
      })
      .map(({ userId }) => nameOf(userId))
      .join(', ');

  const confirmDelete = (zone: Zone) =>
    showDialog(`Borrar «${zone.name}»`, 'Se borrará para todo el círculo.', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Borrar',
        style: 'destructive',
        onPress: () =>
          run(async () => {
            await deleteZone(zone.id);
            await onChanged();
          }),
      },
    ]);

  return (
    <>
      {zones.length === 0 && (
        <Text style={[styles.intro, muted]}>
          Marca sitios como casa o clase para ver quién llega y quién se va.
        </Text>
      )}
      {zones.map((zone) => {
        const people = peopleIn(zone);
        return (
          <View
            key={zone.id}
            style={[
              styles.zone,
              { backgroundColor: theme.colors.card, borderColor: theme.colors.cardBorder },
            ]}
          >
            <Pressable
              style={styles.zoneText}
              onPress={() => onOpen(zone)}
              accessibilityRole="button"
            >
              <Text numberOfLines={1} style={styles.name}>
                {zone.name}
              </Text>
              <Text style={muted}>{people ? `Aquí ahora: ${people}` : 'No hay nadie'}</Text>
            </Pressable>
            <Pressable
              hitSlop={10}
              disabled={busy}
              onPress={() => confirmDelete(zone)}
              accessibilityRole="button"
              accessibilityLabel={`Borrar ${zone.name}`}
            >
              <Ionicons name="trash" size={22} color={theme.colors.danger} />
            </Pressable>
          </View>
        );
      })}

      <Button label="Añadir zona" icon="add" onPress={onAdd} />

      {activity.length > 0 && <Text style={styles.heading}>Hoy</Text>}
      {activity.map((event) => {
        const zone = zones.find(({ id }) => id === event.zoneId);
        const name = nameOf(event.userId);
        if (!zone || !name) return null;
        const self = event.userId === selfId;
        const verb = event.entered
          ? self
            ? 'has llegado a'
            : 'ha llegado a'
          : self
            ? 'has salido de'
            : 'ha salido de';
        return (
          <View key={event.id} style={styles.event}>
            <Ionicons
              name={event.entered ? 'log-in' : 'log-out'}
              size={20}
              color={theme.colors.textMuted}
            />
            <Text style={styles.eventText}>
              {name} {verb} {zone.name}
            </Text>
            <Text style={muted}>
              {new Date(event.at).toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit' })}
            </Text>
          </View>
        );
      })}
    </>
  );
}

const styles = StyleSheet.create({
  intro: { fontSize: 16 },
  zone: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 22,
    borderWidth: 1,
    padding: 16,
  },
  zoneText: { flex: 1, gap: 2 },
  name: { fontSize: 19, fontWeight: '700' },
  heading: { fontSize: 19, fontWeight: '800', marginTop: 8 },
  event: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 4 },
  eventText: { flex: 1, fontSize: 15 },
});
