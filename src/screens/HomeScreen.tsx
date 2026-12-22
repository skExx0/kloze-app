import Ionicons from '@expo/vector-icons/Ionicons';
import type { CameraRef } from '@maplibre/maplibre-react-native';
import { useEffect, useRef, useState } from 'react';
import { BackHandler, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BottomPanel } from '../components/BottomPanel';
import { MapBackground } from '../components/MapBackground';
import { MemberMarkers } from '../components/MemberMarkers';
import { TAB_BAR_HEIGHT, TabBar } from '../components/TabBar';
import { useAction } from '../hooks/useAction';
import { useAppActive } from '../hooks/useAppActive';
import { useCircleLocations } from '../hooks/useCircleLocations';
import { useCircles } from '../hooks/useCircles';
import { useLocationSharing } from '../hooks/useLocationSharing';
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

export function HomeScreen({ userId }: { userId: string }) {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const cameraRef = useRef<CameraRef>(null);
  const appActive = useAppActive();
  const { busy, run } = useAction();
  const [tab, setTab] = useState<TabId>('map');
  const [showPermissions, setShowPermissions] = useState(false);
  const [hasLocation, setHasLocation] = useState(false);

  const showsCircle = appActive && (tab === 'map' || tab === 'circle');
  const circles = useCircles(userId, showsCircle);
  const active = circles.state?.active;
  const members = circles.state?.members ?? [];
  const locations = useCircleLocations(active?.id, members, {
    live: tab === 'map',
    visible: showsCircle,
  });
  const { paused, togglePaused } = useLocationSharing(
    userId,
    appActive && hasLocation && !!active,
  );

  const tabBarHeight = TAB_BAR_HEIGHT + insets.bottom;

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
        ornamentBottom={tabBarHeight + 8}
      >
        <MemberMarkers
          members={members.filter((member) => member.userId !== userId)}
          locations={locations}
        />
      </MapBackground>

      {tab === 'map' && hasLocation && (
        <View style={[styles.actions, { bottom: tabBarHeight + 16 }]}>
          {active && paused !== null && (
            <Pressable
              style={[
                styles.pause,
                { backgroundColor: paused ? theme.colors.accent : theme.colors.card },
              ]}
              disabled={busy}
              onPress={() => run(togglePaused)}
              accessibilityRole="button"
            >
              <Ionicons
                name={paused ? 'play' : 'pause'}
                size={18}
                color={paused ? theme.colors.onAccent : theme.colors.accent}
              />
              <Text style={{ color: paused ? theme.colors.onAccent : theme.colors.text }}>
                {paused ? 'Reanudar ubicación' : 'Pausar ubicación'}
              </Text>
            </Pressable>
          )}
          <Pressable
            style={[styles.recenter, { backgroundColor: theme.colors.card }]}
            onPress={centerOnUser}
            accessibilityRole="button"
            accessibilityLabel="Centrar en mi ubicación"
          >
            <Ionicons name="locate" size={24} color={theme.colors.accent} />
          </Pressable>
        </View>
      )}

      {tab !== 'map' && (
        <View style={[styles.panelArea, { bottom: tabBarHeight }]} pointerEvents="box-none">
          <BottomPanel
            key={tab}
            title={TABS.find(({ id }) => id === tab)!.label}
            height={height - tabBarHeight - insets.top - 8}
          >
            {tab === 'circle' && (
              <CirclePanel userId={userId} circles={circles} locations={locations} />
            )}
            {tab === 'settings' && (
              <SettingsPanel userId={userId} onOpenPermissions={() => setShowPermissions(true)} />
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
  panelArea: { position: 'absolute', top: 0, left: 0, right: 0, overflow: 'hidden' },
  actions: { position: 'absolute', right: 16, flexDirection: 'row', alignItems: 'center', gap: 10 },
  pause: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    height: 44,
    paddingHorizontal: 16,
    borderRadius: 22,
    elevation: 4,
  },
  recenter: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
  },
});
