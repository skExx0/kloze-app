import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { Button } from '../components/Button';
import { Text } from '../components/Text';
import { useAction } from '../hooks/useAction';
import type { useHistory } from '../hooks/useHistory';
import type { Member } from '../services/circles';
import { showDialog } from '../services/dialogs';
import { deleteHistory, setHistoryDays, startOfDay } from '../services/history';
import type { Zone } from '../services/zones';
import { useTheme } from '../theme/ThemeProvider';

const KEEP_OPTIONS = [1, 7, 14, 30];

const formatTime = (at: string) =>
  new Date(at).toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit' });

const formatDistance = (meters: number) =>
  meters < 1000
    ? `${Math.round(meters)} m`
    : `${(meters / 1000).toLocaleString('es', { maximumFractionDigits: 1 })} km`;

function dayLabel(daysAgo: number) {
  if (daysAgo === 0) return 'Hoy';
  if (daysAgo === 1) return 'Ayer';
  return startOfDay(daysAgo).toLocaleDateString('es', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });
}

interface Props {
  selfId: string;
  members: Member[];
  zones: Zone[];
  history: ReturnType<typeof useHistory>;
}

export function HistoryPanel({ selfId, members, zones, history }: Props) {
  const { theme } = useTheme();
  const { busy, run } = useAction();
  const { personId, daysAgo, oldestDay, entries, failed, route, keptDays, reload } = history;
  const muted = { color: theme.colors.textMuted };
  const isSelf = personId === selfId;
  const others = members.filter(({ userId, sharesExact }) => userId !== selfId && sharesExact);
  const points = route.segments.flat();
  const visits = (entries ?? []).flatMap((entry) => {
    const zone = zones.find(({ id }) => id === entry.zoneId);
    return zone && entry.type !== 'point' ? [{ ...entry, zone }] : [];
  });

  const changeKeptDays = (days: number) => {
    const apply = () =>
      run(async () => {
        await setHistoryDays(selfId, days);
        history.setDaysAgo(0);
        reload();
      });
    if (days === keptDays) return;
    if (keptDays === null || days > keptDays) return apply();
    showDialog(
      `Guardar ${days === 1 ? '1 día' : `${days} días`}`,
      'Lo que sea más antiguo se borrará ahora. No se puede deshacer.',
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Borrar lo antiguo', style: 'destructive', onPress: apply },
      ],
    );
  };

  const confirmDelete = () =>
    showDialog('Borrar mi historial', 'Se borrarán todos tus recorridos. No se puede deshacer.', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Borrar',
        style: 'destructive',
        onPress: () =>
          run(async () => {
            await deleteHistory(selfId);
            reload();
          }),
      },
    ]);

  const arrow = (direction: -1 | 1) => {
    const target = daysAgo - direction;
    const disabled = target < 0 || target > oldestDay;
    return (
      <Pressable
        hitSlop={12}
        disabled={disabled}
        onPress={() => history.setDaysAgo(target)}
        accessibilityRole="button"
        accessibilityLabel={direction === -1 ? 'Día anterior' : 'Día siguiente'}
        style={disabled && styles.disabled}
      >
        <Ionicons
          name={direction === -1 ? 'chevron-back' : 'chevron-forward'}
          size={26}
          color={theme.colors.accent}
        />
      </Pressable>
    );
  };

  return (
    <>
      {others.length > 0 && (
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={styles.people}>
            {[{ userId: selfId, name: 'Tú' }, ...others].map(({ userId, name }) => (
              <Button
                key={userId}
                label={name}
                variant={userId === personId ? 'primary' : 'secondary'}
                onPress={() => history.selectPerson(userId)}
              />
            ))}
          </View>
        </ScrollView>
      )}

      <View
        style={[
          styles.day,
          { backgroundColor: theme.colors.card, borderColor: theme.colors.cardBorder },
        ]}
      >
        {arrow(-1)}
        <Text style={styles.dayLabel}>{dayLabel(daysAgo)}</Text>
        {arrow(1)}
      </View>

      {failed && (
        <>
          <Text style={muted}>No se pudo cargar el historial.</Text>
          <Button label="Reintentar" onPress={reload} />
        </>
      )}
      {!failed && !entries && <Text style={muted}>Cargando…</Text>}
      {entries && points.length === 0 && (
        <Text style={muted}>
          {isSelf
            ? 'No hay recorrido guardado este día.'
            : 'No hay recorrido este día. Puede que no se haya movido, que estuviera en pausa o que no lo conserve.'}
        </Text>
      )}
      {points.length > 0 && (
        <View>
          <Text style={styles.distance}>{formatDistance(route.meters)}</Text>
          <Text style={muted}>
            {points.length === 1
              ? `Un solo punto, a las ${formatTime(points[0].at)}`
              : `De ${formatTime(points[0].at)} a ${formatTime(points[points.length - 1].at)}`}
          </Text>
        </View>
      )}

      {visits.map((visit) => (
        <View key={`${visit.at}-${visit.type}`} style={styles.visit}>
          <Ionicons
            name={visit.type === 'enter_zone' ? 'log-in' : 'log-out'}
            size={20}
            color={theme.colors.textMuted}
          />
          <Text style={styles.visitText}>
            {visit.type === 'enter_zone' ? 'Llegada a' : 'Salida de'} {visit.zone.name}
          </Text>
          <Text style={muted}>{formatTime(visit.at)}</Text>
        </View>
      ))}

      {isSelf && keptDays !== null && (
        <>
          <Text style={styles.heading}>Cuántos días se guarda el tuyo</Text>
          <Text style={muted}>
            Lo ven los círculos donde compartes el punto exacto, desde que coincidís en ellos.
          </Text>
          <View style={styles.options}>
            {KEEP_OPTIONS.map((days) => (
              <View key={days} style={styles.option}>
                <Button
                  label={String(days)}
                  variant={days === keptDays ? 'primary' : 'secondary'}
                  disabled={busy}
                  onPress={() => changeKeptDays(days)}
                />
              </View>
            ))}
          </View>
          <Button
            label="Borrar mi historial"
            variant="danger"
            disabled={busy}
            onPress={confirmDelete}
          />
        </>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  people: { flexDirection: 'row', gap: 8 },
  day: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 22,
    borderWidth: 1,
    padding: 12,
  },
  dayLabel: { fontSize: 18, fontWeight: '700' },
  disabled: { opacity: 0.25 },
  distance: { fontSize: 34, fontWeight: '800', letterSpacing: -0.5 },
  visit: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 4 },
  visitText: { flex: 1, fontSize: 15 },
  heading: { fontSize: 19, fontWeight: '800', marginTop: 8 },
  options: { flexDirection: 'row', gap: 8 },
  option: { flex: 1 },
});
