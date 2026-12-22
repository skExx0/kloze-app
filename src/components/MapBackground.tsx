import { Camera, Map, NativeUserLocation, type CameraRef } from '@maplibre/maplibre-react-native';
import type { RefObject } from 'react';
import { StyleSheet } from 'react-native';

import { useTheme } from '../theme/ThemeProvider';

interface Props {
  cameraRef: RefObject<CameraRef | null>;
  showUserLocation: boolean;
  ornamentBottom: number;
}

export function MapBackground({ cameraRef, showUserLocation, ornamentBottom }: Props) {
  const { theme } = useTheme();

  return (
    <Map
      style={StyleSheet.absoluteFill}
      mapStyle={theme.mapStyle}
      logo={false}
      attributionPosition={{ bottom: ornamentBottom, left: 8 }}
    >
      <Camera ref={cameraRef} initialViewState={{ center: [-3.7038, 40.4168], zoom: 5 }} />
      {showUserLocation && <NativeUserLocation />}
    </Map>
  );
}
