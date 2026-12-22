import Ionicons from '@expo/vector-icons/Ionicons';
import type { CameraRef } from '@maplibre/maplibre-react-native';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef, useState } from 'react';
import { BackHandler, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';

import { BottomPanel } from './src/components/BottomPanel';
import { MapBackground } from './src/components/MapBackground';
import { TAB_BAR_HEIGHT, TabBar } from './src/components/TabBar';
import { PermissionsScreen } from './src/screens/PermissionsScreen';
import { SettingsPanel } from './src/screens/SettingsPanel';
import { getCurrentLngLat } from './src/services/location';
import { getPermissionStatus, isOnboardingDone, setOnboardingDone } from './src/services/permissions';
import { TABS, type TabId } from './src/tabs';
import { ThemeProvider, useTheme } from './src/theme/ThemeProvider';

const PLACEHOLDERS: Partial<Record<TabId, string>> = {
  zones: 'Las zonas seguras llegarán en el hito 3.',
  history: 'El historial de ubicaciones llegará en el hito 4.',
  circle: 'La creación y unión a círculos llegará en el hito 2.',
};

function Home() {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const cameraRef = useRef<CameraRef>(null);
  const [tab, setTab] = useState<TabId>('map');
  const [showPermissions, setShowPermissions] = useState(false);
  const [hasLocation, setHasLocation] = useState(false);

  const tabBarHeight = TAB_BAR_HEIGHT + insets.bottom;

  const centerOnUser = async () => {
    const center = await getCurrentLngLat().catch(() => null);
    if (center) cameraRef.current?.flyTo({ center, zoom: 15 });
  };

  useEffect(() => {
    isOnboardingDone().then((done) => setShowPermissions(!done));
  }, []);

  useEffect(() => {
    if (showPermissions) return;
    getPermissionStatus().then(({ foreground }) => {
      setHasLocation(foreground);
      if (foreground) centerOnUser();
    });
  }, [showPermissions]);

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
      <StatusBar style={theme.name === 'dark' ? 'light' : 'dark'} />
      <MapBackground
        cameraRef={cameraRef}
        showUserLocation={hasLocation}
        ornamentBottom={tabBarHeight + 8}
      />

      {tab === 'map' && hasLocation && (
        <Pressable
          style={[styles.recenter, { bottom: tabBarHeight + 16, backgroundColor: theme.colors.card }]}
          onPress={centerOnUser}
          accessibilityRole="button"
          accessibilityLabel="Centrar en mi ubicación"
        >
          <Ionicons name="locate" size={24} color={theme.colors.accent} />
        </Pressable>
      )}

      {tab !== 'map' && (
        <View style={[styles.panelArea, { bottom: tabBarHeight }]} pointerEvents="box-none">
          <BottomPanel
            key={tab}
            title={TABS.find(({ id }) => id === tab)!.label}
            height={height - tabBarHeight - insets.top - 8}
          >
            {tab === 'settings' ? (
              <SettingsPanel onOpenPermissions={() => setShowPermissions(true)} />
            ) : (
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

export default function App() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <Home />
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  panelArea: { position: 'absolute', top: 0, left: 0, right: 0, overflow: 'hidden' },
  recenter: {
    position: 'absolute',
    right: 16,
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
  },
});
