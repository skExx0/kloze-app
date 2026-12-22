import { Camera, Map, NativeUserLocation, type CameraRef } from '@maplibre/maplibre-react-native';
import type { ReactNode, RefObject } from 'react';
import { StyleSheet } from 'react-native';

import { useTheme } from '../theme/ThemeProvider';

interface Props {
  cameraRef: RefObject<CameraRef | null>;
  showUserLocation: boolean;
  ornamentBottom: number;
  children?: ReactNode;
}

export function MapBackground({ cameraRef, showUserLocation, ornamentBottom, children }: Props) {
  const { theme } = useTheme();

  return (
    <Map
      style={StyleSheet.absoluteFill}
      mapStyle={theme.mapStyle}
      logo={false}
      attributionPosition={{ bottom: ornamentBottom, left: 12 }}
      compass={false}
    >
      <Camera ref={cameraRef} initialViewState={{ center: [-3.7038, 40.4168], zoom: 5 }} />
      {showUserLocation && <NativeUserLocation />}
      {children}
    </Map>
  );
}
