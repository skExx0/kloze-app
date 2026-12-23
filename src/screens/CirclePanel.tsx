import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { Alert, Pressable, Share, StyleSheet, View } from 'react-native';

import { Avatar } from '../components/Avatar';
import { Button } from '../components/Button';
import { CircleForm } from '../components/CircleForm';
import { memberStatus } from '../components/memberStatus';
import { Text } from '../components/Text';
import { useAction } from '../hooks/useAction';
import type { LocationsByUser } from '../hooks/useCircleLocations';
import type { useCircles } from '../hooks/useCircles';
import {
  leaveCircle,
  regenerateInviteCode,
  removeMember,
  type Circle,
  type Member,
} from '../services/circles';
import { useTheme } from '../theme/ThemeProvider';

interface Props {
  userId: string;
  circles: ReturnType<typeof useCircles>;
  locations: LocationsByUser;
  onSelectMember: (userId: string) => void;
}

export function CirclePanel({ userId, circles, locations, onSelectMember }: Props) {
  const { theme } = useTheme();
  const { busy, run } = useAction();
  const [adding, setAdding] = useState(false);
  const [managing, setManaging] = useState(false);
  const { state, failed, reload } = circles;
  const muted = { color: theme.colors.textMuted };

  if (!state) {
    return failed ? (
      <>
        <Text style={muted}>No se pudieron cargar tus círculos.</Text>
        <Button label="Reintentar" disabled={busy} onPress={() => run(() => reload())} />
      </>
    ) : (
      <Text style={muted}>Cargando…</Text>
    );
  }

  const { active, members } = state;

  const finishForm = async (circleId: string) => {
    await reload(circleId);
    setAdding(false);
  };

  if (!active) {
    return (
      <>
        <Text style={muted}>Únete a un círculo con un código o crea el tuyo.</Text>
        <CircleForm onDone={finishForm} />
      </>
    );
  }

  const confirmRemove = (member: Member) =>
    Alert.alert(
      `Expulsar a ${member.name}`,
      'Dejará de veros y el código de invitación cambiará para que no pueda volver a entrar.',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Expulsar',
          style: 'destructive',
          onPress: () =>
            run(async () => {
              await removeMember(active.id, member.userId);
              await reload();
            }),
        },
      ],
    );

  const confirmNewCode = () =>
    Alert.alert('Cambiar el código', 'El código actual dejará de funcionar.', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Cambiar',
        onPress: () =>
          run(async () => {
            await regenerateInviteCode(active.id);
            await reload();
          }),
      },
    ]);

  const confirmLeave = (circle: Circle) =>
    Alert.alert(
      circle.isOwner ? 'Borrar círculo' : 'Salir del círculo',
      circle.isOwner
        ? `«${circle.name}» se borrará para todos sus miembros. No se puede deshacer.`
        : `Dejarás de ver a «${circle.name}» y sus miembros dejarán de verte.`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: circle.isOwner ? 'Borrar' : 'Salir',
          style: 'destructive',
          onPress: () =>
            run(async () => {
              await leaveCircle(circle, userId);
              await reload();
            }),
        },
      ],
    );

  return (
    <>
      {state.circles.length > 1 && (
        <View style={styles.circles}>
          {state.circles.map((circle) => (
            <Button
              key={circle.id}
              label={circle.name}
              variant={circle.id === active.id ? 'primary' : 'secondary'}
              disabled={busy}
              onPress={() => run(() => reload(circle.id))}
            />
          ))}
        </View>
      )}

      <Text style={[styles.count, muted]}>
        {members.length > 1
          ? `Sois ${members.length} en este círculo`
          : 'Aún no hay nadie más. Comparte el código.'}
      </Text>

      <View style={styles.members}>
        {members.map((member, index) => {
          const location = locations[member.userId];
          const battery = location?.is_paused ? null : (location?.battery ?? null);
          return (
            <Pressable
              onPress={() => onSelectMember(member.userId)}
              disabled={location?.lat == null}
              accessibilityRole="button"
              key={member.userId}
              style={[
                styles.member,
                { backgroundColor: theme.colors.card, borderColor: theme.colors.cardBorder },
              ]}
            >
              <View style={styles.memberTop}>
                <Avatar name={member.name} index={index} size={54} battery={battery} />
                {location?.is_paused && (
                  <Ionicons name="eye-off" size={20} color={theme.colors.textMuted} />
                )}
                {battery !== null && (
                  <View style={styles.battery}>
                    {location?.is_charging && (
                      <Ionicons name="flash" size={14} color={theme.colors.text} />
                    )}
                    <Text style={styles.batteryText}>{battery} %</Text>
                  </View>
                )}
              </View>
              <Text numberOfLines={1} style={styles.name}>
                {member.name}
                {member.userId === userId && ', tú'}
              </Text>
              <Text style={muted}>{memberStatus(location)}</Text>
              {managing && member.userId !== userId && (
                <View style={styles.remove}>
                  <Button
                    label="Expulsar"
                    variant="danger"
                    disabled={busy}
                    onPress={() => confirmRemove(member)}
                  />
                </View>
              )}
            </Pressable>
          );
        })}
      </View>

      <Button
        label={`Invitar con ${active.inviteCode}`}
        icon="share-social"
        onPress={() =>
          run(() =>
            Share.share({
              message: `Únete a «${active.name}» en Kloze con el código ${active.inviteCode}`,
            }),
          )
        }
      />

      {managing && (
        <Button
          label="Cambiar el código"
          icon="refresh"
          variant="secondary"
          disabled={busy}
          onPress={confirmNewCode}
        />
      )}
      {active.isOwner && (
        <Button
          label={managing ? 'Terminar' : 'Administrar círculo'}
          variant="secondary"
          onPress={() => setManaging(!managing)}
        />
      )}

      {adding && <CircleForm onDone={finishForm} />}
      <Button
        label={adding ? 'Cancelar' : 'Añadir otro círculo'}
        variant="secondary"
        onPress={() => setAdding(!adding)}
      />
      <Button
        label={active.isOwner ? 'Borrar círculo' : 'Salir del círculo'}
        variant="danger"
        disabled={busy}
        onPress={() => confirmLeave(active)}
      />
    </>
  );
}

const styles = StyleSheet.create({
  circles: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  count: { fontSize: 16 },
  members: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 12 },
  member: { width: '48.3%', borderRadius: 24, borderWidth: 1, padding: 14 },
  memberTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  battery: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  remove: { marginTop: 12 },
  batteryText: { fontSize: 15, fontWeight: '700' },
  name: { fontSize: 19, fontWeight: '700', marginTop: 8 },
});
