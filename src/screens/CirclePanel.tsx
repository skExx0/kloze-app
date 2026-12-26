import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { Pressable, Share, StyleSheet, View } from 'react-native';

import { Avatar } from '../components/Avatar';
import { Button } from '../components/Button';
import { CircleForm } from '../components/CircleForm';
import { memberStatus } from '../components/memberStatus';
import { OptionRow } from '../components/OptionRow';
import { Text } from '../components/Text';
import { useAction } from '../hooks/useAction';
import type { LocationsByUser } from '../hooks/useCircleLocations';
import type { useCircles } from '../hooks/useCircles';
import {
  approveRequest,
  leaveCircle,
  regenerateInviteCode,
  rejectRequest,
  removeMember,
  setRequiresApproval,
  setSharesExact,
  type Circle,
  type Member,
} from '../services/circles';
import { showDialog } from '../services/dialogs';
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

  const { active, members, requests, pendingCount } = state;

  const finishForm = async (circleId: string | null) => {
    await reload(circleId ?? undefined);
    setAdding(false);
  };

  const pendingNotice = pendingCount > 0 && (
    <Text style={muted}>
      {pendingCount === 1
        ? 'Tienes una solicitud esperando aprobación.'
        : `Tienes ${pendingCount} solicitudes esperando aprobación.`}
    </Text>
  );

  if (!active) {
    return (
      <>
        {pendingNotice}
        <Text style={muted}>Únete a un círculo con un código o crea el tuyo.</Text>
        <CircleForm onDone={finishForm} />
      </>
    );
  }

  const self = members.find((member) => member.userId === userId);

  const change = (action: () => Promise<void>) =>
    run(async () => {
      await action();
      await reload();
    });

  const confirmRemove = (member: Member) =>
    showDialog(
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
    showDialog('Cambiar el código', 'El código actual dejará de funcionar.', [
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
    showDialog(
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

      {pendingNotice}

      {requests.map((request) => (
        <View
          key={request.userId}
          style={[
            styles.request,
            { backgroundColor: theme.colors.card, borderColor: theme.colors.accent },
          ]}
        >
          <Text style={styles.name}>{request.name} quiere entrar</Text>
          <Text style={muted}>Apruébalo solo si sabes quién es.</Text>
          <View style={styles.requestActions}>
            <View style={styles.requestAction}>
              <Button
                label="Rechazar"
                variant="secondary"
                disabled={busy}
                onPress={() => change(() => rejectRequest(active.id, request.userId))}
              />
            </View>
            <View style={styles.requestAction}>
              <Button
                label="Aprobar"
                disabled={busy}
                onPress={() => change(() => approveRequest(active.id, request.userId))}
              />
            </View>
          </View>
        </View>
      ))}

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
              <Text style={muted}>
                {memberStatus(location)}
                {!member.sharesExact && ', aproximada'}
              </Text>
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

      {self && (
        <OptionRow
          icon={self.sharesExact ? 'location' : 'cloud'}
          title={self.sharesExact ? 'Te ven en el punto exacto' : 'Solo ven tu zona aproximada'}
          description={
            self.sharesExact
              ? 'Toca para que este círculo solo vea una zona de un kilómetro.'
              : 'Toca para que este círculo vuelva a ver el punto exacto.'
          }
          disabled={busy}
          onPress={() => change(() => setSharesExact(active.id, userId, !self.sharesExact))}
        />
      )}

      {managing && (
        <OptionRow
          icon={active.requiresApproval ? 'shield-checkmark' : 'shield-outline'}
          title={
            active.requiresApproval ? 'Apruebas a quien entra' : 'Entra cualquiera con el código'
          }
          description={
            active.requiresApproval
              ? 'Toca para que baste con el código.'
              : 'Toca para tener que aprobar a cada persona.'
          }
          disabled={busy}
          onPress={() => change(() => setRequiresApproval(active.id, !active.requiresApproval))}
        />
      )}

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
  request: { borderRadius: 24, borderWidth: 2, padding: 16, gap: 4 },
  requestActions: { flexDirection: 'row', gap: 8, marginTop: 10 },
  requestAction: { flex: 1 },
  members: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 12 },
  member: { width: '48.3%', borderRadius: 24, borderWidth: 1, padding: 14 },
  memberTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  battery: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  remove: { marginTop: 12 },
  batteryText: { fontSize: 15, fontWeight: '700' },
  name: { fontSize: 19, fontWeight: '700', marginTop: 8 },
});
