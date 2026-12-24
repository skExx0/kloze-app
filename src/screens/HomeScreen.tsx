import Ionicons from '@expo/vector-icons/Ionicons';
import type { CameraRef } from '@maplibre/maplibre-react-native';
import { useEffect, useRef, useState } from 'react';
import { BackHandler, Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BottomPanel } from '../components/BottomPanel';
import { Button } from '../components/Button';
import { Glass } from '../components/Glass';
import { MapBackground } from '../components/MapBackground';
import { MapCircles } from '../components/MapCircles';
import { MemberCard } from '../components/MemberCard';
import { MemberMarkers } from '../components/MemberMarkers';
import { RouteLine } from '../components/RouteLine';
import { TAB_BAR_SPACE, TabBar } from '../components/TabBar';
import { Text } from '../components/Text';
import { ZoneEditor } from '../components/ZoneEditor';
import { useAction } from '../hooks/useAction';
import { useAppActive } from '../hooks/useAppActive';
import { useCircleLocations } from '../hooks/useCircleLocations';
import { useCircles } from '../hooks/useCircles';
import { useHistory } from '../hooks/useHistory';
import { useKeyboardHeight } from '../hooks/useKeyboardHeight';
import { useLocationSharing } from '../hooks/useLocationSharing';
import { useNewMembers } from '../hooks/useNewMembers';
import { useSharingReminder } from '../hooks/useSharingReminder';
import { useZones } from '../hooks/useZones';
import { getCurrentLngLat } from '../services/locations';
import { getPermissionStatus, isOnboardingDone, setOnboardingDone } from '../services/permissions';
import { createZone } from '../services/zones';
import { TABS, type TabId } from '../tabs';
import { useTheme } from '../theme/ThemeProvider';
import { CirclePanel } from './CirclePanel';
import { HistoryPanel } from './HistoryPanel';
import { PermissionsScreen } from './PermissionsScreen';
import { SettingsPanel } from './SettingsPanel';
import { ZonesPanel } from './ZonesPanel';

const DEFAULT_CENTER: [number, number] = [-3.7038, 40.4168];
const DEFAULT_RADIUS = 200;
const APPROXIMATE_RADIUS = 700;
const MIN_ROUTE_SPAN = 0.004;
const PANEL_COVER = 1.8;
const HISTORY_PANEL_OPEN_AT = 0.45;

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

  const showsCircle = appActive && tab !== 'settings' && tab !== 'history';
  const circles = useCircles(userId, showsCircle);
  const active = circles.state?.active;
  const members = circles.state?.members ?? [];
  const locations = useCircleLocations(userId, active?.id, members, {
    live: tab === 'map',
    visible: showsCircle,
  });
  useNewMembers(userId, active, members);
  const { paused, togglePaused } = useLocationSharing(userId, {
    active: appActive,
    hasLocation,
    inCircle: circles.state ? !!active : null,
  });
  const {
    zones,
    activity,
    reload: reloadZones,
  } = useZones(circles.state?.circles, active?.id, {
    enabled: showsCircle,
    showActivity: tab === 'zones',
  });
  useSharingReminder(userId, circles.state?.circles, paused === false, () => setTab('circle'));
  const history = useHistory(userId, appActive && tab === 'history');
  const keyboardHeight = useKeyboardHeight();
  const [center, setCenter] = useState(DEFAULT_CENTER);
  const [draftRadius, setDraftRadius] = useState<number | null>(null);

  const selectedIndex = members.findIndex((member) => member.userId === selectedId);
  const selectedLocation = selectedId ? locations[selectedId] : undefined;

  const showMember = (memberId: string) => {
    const location = locations[memberId];
    if (!location || location.lat === null || location.lng === null) return;
    setTab('map');
    setSelectedId(memberId === userId ? null : memberId);
    cameraRef.current?.flyTo({ center: [location.lng, location.lat], zoom: 15, duration: 800 });
  };

  const addZone = () => {
    setSelectedId(null);
    setTab('map');
    setDraftRadius(DEFAULT_RADIUS);
    centerOnUser();
  };

  const saveZone = async (name: string) => {
    if (!active || draftRadius === null) return;
    const [lng, lat] = center;
    await createZone({ circleId: active.id, name, lat, lng, radius: draftRadius });
    setDraftRadius(null);
    setTab('zones');
    await reloadZones().catch(() => {});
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
    if (tab === 'map' && draftRadius === null) return;
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      setDraftRadius(null);
      setTab(draftRadius === null ? 'map' : 'zones');
      return true;
    });
    return () => subscription.remove();
  }, [tab, draftRadius]);

  useEffect(() => {
    const points = history.route.segments.flat();
    if (tab !== 'history' || points.length === 0) return;
    const lats = points.map(({ lat }) => lat);
    const lngs = points.map(({ lng }) => lng);
    const north = Math.max(...lats);
    const south = Math.min(...lats);
    const height = Math.max(north - south, MIN_ROUTE_SPAN);
    const margin = Math.max(Math.max(...lngs) - Math.min(...lngs), MIN_ROUTE_SPAN) * 0.15;
    cameraRef.current?.fitBounds(
      [
        Math.min(...lngs) - margin,
        south - height * PANEL_COVER,
        Math.max(...lngs) + margin,
        north + height * 0.35,
      ],
      { duration: 800 },
    );
  }, [tab, history.route]);

  const closePermissions = () => {
    setOnboardingDone();
    setShowPermissions(false);
  };

  return (
    <View style={styles.root}>
      <MapBackground
        cameraRef={cameraRef}
        showUserLocation={hasLocation && appActive && tab === 'map'}
        ornamentBottom={bottomSpace + 8}
        onPress={() => setSelectedId(null)}
        onCenterChange={setCenter}
      >
        <MapCircles
          id="approximate"
          color={theme.colors.accent}
          circles={Object.values(locations).flatMap(({ user_id, lat, lng, approximate }) =>
            approximate && lat !== null && lng !== null
              ? [{ id: user_id, lat, lng, radius: APPROXIMATE_RADIUS }]
              : [],
          )}
        />
        <MapCircles
          id="zones"
          color={theme.colors.logoDot}
          circles={[
            ...zones,
            ...(draftRadius === null
              ? []
              : [{ id: 'draft', lng: center[0], lat: center[1], radius: draftRadius }]),
          ]}
        />
        <RouteLine route={tab === 'history' ? history.route : null} />
        {tab !== 'history' && (
          <MemberMarkers
            selfId={userId}
            members={members}
            locations={locations}
            onSelect={showMember}
          />
        )}
      </MapBackground>

      {tab === 'map' && draftRadius === null && (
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

      {draftRadius !== null && (
        <>
          <View style={styles.crosshair} pointerEvents="none">
            <Ionicons name="add" size={36} color={theme.colors.text} />
          </View>
          <View
            style={[
              styles.memberCard,
              { bottom: Math.max(keyboardHeight + 12, insets.bottom + 12) },
            ]}
          >
            <ZoneEditor
              radius={draftRadius}
              onRadiusChange={setDraftRadius}
              onSave={saveZone}
              onCancel={() => {
                setDraftRadius(null);
                setTab('zones');
              }}
            />
          </View>
        </>
      )}

      {tab === 'map' &&
        draftRadius === null &&
        !selectedId &&
        hasLocation &&
        active &&
        paused !== null && (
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
            openAt={tab === 'history' ? HISTORY_PANEL_OPEN_AT : undefined}
            onClose={() => setTab('map')}
          >
            {tab === 'zones' &&
              (active ? (
                <ZonesPanel
                  selfId={userId}
                  members={members}
                  locations={locations}
                  zones={zones}
                  activity={activity}
                  onAdd={addZone}
                  onOpen={(zone) => {
                    setTab('map');
                    cameraRef.current?.flyTo({ center: [zone.lng, zone.lat], zoom: 15 });
                  }}
                  onChanged={reloadZones}
                />
              ) : (
                <Text style={{ color: theme.colors.textMuted }}>
                  Primero únete a un círculo o crea uno.
                </Text>
              ))}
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
            {tab === 'history' && (
              <HistoryPanel selfId={userId} members={members} zones={zones} history={history} />
            )}
          </BottomPanel>
        </View>
      )}

      {draftRadius === null && (
        <TabBar active={tab} bottomInset={insets.bottom} onChange={setTab} />
      )}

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
  crosshair: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  memberCard: { position: 'absolute', left: 12, right: 12 },
  pause: { position: 'absolute', left: 16, right: 16, alignItems: 'center' },
});
