import { useState } from 'react';
import { Alert, Share, StyleSheet, Text, View } from 'react-native';

import { Button } from '../components/Button';
import { CircleForm } from '../components/CircleForm';
import { memberStatus } from '../components/memberStatus';
import { useAction } from '../hooks/useAction';
import type { LocationsByUser } from '../hooks/useCircleLocations';
import type { useCircles } from '../hooks/useCircles';
import { leaveCircle, type Circle } from '../services/circles';
import { useTheme } from '../theme/ThemeProvider';

interface Props {
  userId: string;
  circles: ReturnType<typeof useCircles>;
  locations: LocationsByUser;
}

export function CirclePanel({ userId, circles, locations }: Props) {
  const { theme } = useTheme();
  const { busy, run } = useAction();
  const [adding, setAdding] = useState(false);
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

      <View style={[styles.card, { backgroundColor: theme.colors.card }]}>
        <Text style={[styles.name, { color: theme.colors.text }]}>{active.name}</Text>
        <Text style={muted}>Código de invitación</Text>
        <Text selectable style={[styles.code, { color: theme.colors.text }]}>
          {active.inviteCode}
        </Text>
        <Button
          label="Compartir código"
          onPress={() =>
            run(() =>
              Share.share({
                message: `Únete a «${active.name}» en Kloze con el código ${active.inviteCode}`,
              }),
            )
          }
        />
      </View>

      {members.map((member) => (
        <View key={member.userId} style={[styles.member, { borderColor: theme.colors.border }]}>
          <Text style={[styles.memberName, { color: theme.colors.text }]}>
            {member.name}
            {member.userId === userId && ' (tú)'}
          </Text>
          <Text style={muted}>{memberStatus(locations[member.userId])}</Text>
        </View>
      ))}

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
  card: { borderRadius: 16, padding: 16, gap: 8 },
  name: { fontSize: 18, fontWeight: '700' },
  code: { fontSize: 24, fontWeight: '700', letterSpacing: 3 },
  member: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  memberName: { flexShrink: 1, fontSize: 16, fontWeight: '600' },
});
