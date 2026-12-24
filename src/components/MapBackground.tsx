import { Camera, Map, type CameraRef } from '@maplibre/maplibre-react-native';
import type { ReactNode, RefObject } from 'react';
import { StyleSheet, View } from 'react-native';

import { useTheme } from '../theme/ThemeProvider';
import { UserPuck } from './UserPuck';

interface Props {
  cameraRef: RefObject<CameraRef | null>;
  showUserLocation: boolean;
  ornamentBottom: number;
  onPress: () => void;
  onCenterChange: (center: [number, number]) => void;
  children?: ReactNode;
}

export function MapBackground({
  cameraRef,
  showUserLocation,
  ornamentBottom,
  onPress,
  onCenterChange,
  children,
}: Props) {
  const { theme } = useTheme();

  return (
    <>
      <Map
        style={StyleSheet.absoluteFill}
        mapStyle={theme.mapStyle}
        logo={false}
        onPress={onPress}
        onRegionDidChange={({ nativeEvent }) => onCenterChange(nativeEvent.center)}
        attributionPosition={{ bottom: ornamentBottom, left: 12 }}
        compass={false}
      >
        <Camera ref={cameraRef} initialViewState={{ center: [-3.7038, 40.4168], zoom: 5 }} />
        {showUserLocation && <UserPuck />}
        {children}
      </Map>
      <View pointerEvents="none" style={styles.surfaceCover} />
    </>
  );
}

// Android oculta lo que aparece sobre un SurfaceView si su región transparente queda obsoleta;
// una vista con fondo que cubra todo el mapa evita que exista esa región.
const styles = StyleSheet.create({
  surfaceCover: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(0, 0, 0, 0.01)' },
});
