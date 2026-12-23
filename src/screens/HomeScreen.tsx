import Ionicons from '@expo/vector-icons/Ionicons';
import type { CameraRef } from '@maplibre/maplibre-react-native';
import { useEffect, useRef, useState } from 'react';
import { BackHandler, Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BottomPanel } from '../components/BottomPanel';
import { Button } from '../components/Button';
import { Glass } from '../components/Glass';
import { MapBackground } from '../components/MapBackground';
import { MemberCard } from '../components/MemberCard';
import { MemberMarkers } from '../components/MemberMarkers';
import { TAB_BAR_SPACE, TabBar } from '../components/TabBar';
import { Text } from '../components/Text';
import { useAction } from '../hooks/useAction';
import { useAppActive } from '../hooks/useAppActive';
import { useCircleLocations } from '../hooks/useCircleLocations';
import { useCircles } from '../hooks/useCircles';
import { useLocationSharing } from '../hooks/useLocationSharing';
import { useNewMembers } from '../hooks/useNewMembers';
import { getCurrentLngLat } from '../services/locations';
import { getPermissionStatus, isOnboardingDone, setOnboardingDone } from '../services/permissions';
import { TABS, type TabId } from '../tabs';
import { useTheme } from '../theme/ThemeProvider';
import { CirclePanel } from './CirclePanel';
import { PermissionsScreen } from './PermissionsScreen';
import { SettingsPanel } from './SettingsPanel';

const PLACEHOLDERS: Partial<Record<TabId, string>> = {
  zones: 'Las zonas seguras llegarán en el hito 3.',
  history: 'El historial de ubicaciones llegará en el hito 4.',
};

interface Props {
  userId: string;
  lockEnabled: boolean;
  onToggleLock: () => Promise<void>;
}

export function HomeScreen({ userId, lockEnabled, onToggleLock }: Props) {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const cameraRef = useRef<CameraRef>(null);
  const appActive = useAppActive();
  const { busy, run } = useAction();
  const [tab, setTab] = useState<TabId>('map');
  const [showPermissions, setShowPermissions] = useState(false);
  const [hasLocation, setHasLocation] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const showsCircle = appActive && (tab === 'map' || tab === 'circle');
  const circles = useCircles(userId, showsCircle);
  const active = circles.state?.active;
  const members = circles.state?.members ?? [];
  const locations = useCircleLocations(active?.id, members, {
    live: tab === 'map',
    visible: showsCircle,
  });
  useNewMembers(userId, active, members);
  const { paused, togglePaused } = useLocationSharing(userId, appActive && hasLocation && !!active);

  const selectedIndex = members.findIndex((member) => member.userId === selectedId);
  const selectedLocation = selectedId ? locations[selectedId] : undefined;

  const showMember = (memberId: string) => {
    const location = locations[memberId];
    if (!location || location.lat === null || location.lng === null) return;
    setTab('map');
    setSelectedId(memberId === userId ? null : memberId);
    cameraRef.current?.flyTo({ center: [location.lng, location.lat], zoom: 15, duration: 800 });
  };

  const bottomSpace = TAB_BAR_SPACE + insets.bottom;

  const centerOnUser = async () => {
    const center = await getCurrentLngLat().catch(() => null);
    if (center) cameraRef.current?.flyTo({ center, zoom: 15 });
  };

  useEffect(() => {
    isOnboardingDone().then((done) => setShowPermissions(!done));
  }, []);

  useEffect(() => {
    if (appActive) getPermissionStatus().then(({ foreground }) => setHasLocation(foreground));
  }, [appActive, showPermissions]);

  useEffect(() => {
    if (hasLocation) centerOnUser();
  }, [hasLocation]);

  useEffect(() => {
    if (tab === 'map') return;
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      setTab('map');
      return true;
    });
    return () => subscription.remove();
  }, [tab]);

  const closePermissions = () => {
    setOnboardingDone();
    setShowPermissions(false);
  };

  return (
    <View style={styles.root}>
      <MapBackground
        cameraRef={cameraRef}
        showUserLocation={hasLocation}
        ornamentBottom={bottomSpace + 8}
        onPress={() => setSelectedId(null)}
      >
        <MemberMarkers
          selfId={userId}
          members={members}
          locations={locations}
          onSelect={showMember}
        />
      </MapBackground>

      {tab === 'map' && (
        <View style={[styles.top, { top: insets.top + 12 }]} pointerEvents="box-none">
          {circles.state && (
            <Glass radius={24} style={styles.circle}>
              <Pressable
                style={styles.circlePress}
                onPress={() => setTab('circle')}
                accessibilityRole="button"
              >
                <Text numberOfLines={1} style={styles.circleName}>
                  {active?.name ?? 'Únete a un círculo'}
                </Text>
              </Pressable>
            </Glass>
          )}
          {hasLocation && (
            <Glass radius={24} style={styles.locate}>
              <Pressable
                style={styles.locatePress}
                onPress={centerOnUser}
                accessibilityRole="button"
                accessibilityLabel="Centrar en mi ubicación"
              >
                <Ionicons name="locate" size={24} color={theme.colors.accent} />
              </Pressable>
            </Glass>
          )}
        </View>
      )}

      {tab === 'map' && selectedIndex >= 0 && selectedLocation && !selectedLocation.is_paused && (
        <View style={[styles.memberCard, { bottom: bottomSpace + 12 }]}>
          <MemberCard
            name={members[selectedIndex].name}
            index={selectedIndex}
            location={selectedLocation}
            onClose={() => setSelectedId(null)}
          />
        </View>
      )}

      {tab === 'map' && !selectedId && hasLocation && active && paused !== null && (
        <View style={[styles.pause, { bottom: bottomSpace + 16 }]} pointerEvents="box-none">
          <Button
            label={paused ? 'Volver a aparecer' : 'Desaparecer un rato'}
            icon={paused ? 'eye' : 'eye-off'}
            disabled={busy}
            onPress={() => run(togglePaused)}
          />
        </View>
      )}

      {tab !== 'map' && (
        <View style={styles.panelArea} pointerEvents="box-none">
          <BottomPanel
            key={tab}
            title={
              tab === 'circle' && active ? active.name : TABS.find(({ id }) => id === tab)!.label
            }
            height={height - insets.top - 8}
            bottomSpace={bottomSpace}
            onClose={() => setTab('map')}
          >
            {tab === 'circle' && (
              <CirclePanel
                userId={userId}
                circles={circles}
                locations={locations}
                onSelectMember={showMember}
              />
            )}
            {tab === 'settings' && (
              <SettingsPanel
                userId={userId}
                lockEnabled={lockEnabled}
                onToggleLock={onToggleLock}
                onOpenPermissions={() => setShowPermissions(true)}
              />
            )}
            {PLACEHOLDERS[tab] && (
              <Text style={{ color: theme.colors.textMuted }}>{PLACEHOLDERS[tab]}</Text>
            )}
          </BottomPanel>
        </View>
      )}

      <TabBar active={tab} bottomInset={insets.bottom} onChange={setTab} />

      {showPermissions && <PermissionsScreen onClose={closePermissions} />}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  panelArea: { ...StyleSheet.absoluteFill, overflow: 'hidden' },
  top: {
    position: 'absolute',
    left: 16,
    right: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  circle: { height: 48, flexShrink: 1 },
  circlePress: { flex: 1, justifyContent: 'center', paddingHorizontal: 18 },
  circleName: { fontSize: 19, fontWeight: '800' },
  locate: { width: 48, height: 48, marginLeft: 'auto' },
  locatePress: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  memberCard: { position: 'absolute', left: 12, right: 12 },
  pause: { position: 'absolute', left: 16, right: 16, alignItems: 'center' },
});
