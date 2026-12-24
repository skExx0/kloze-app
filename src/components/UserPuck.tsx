import { Images, Layer, UserLocation } from '@maplibre/maplibre-react-native';

import { useHeading } from '../hooks/useHeading';

const HEADING_CONE = require('../../assets/heading-cone.png');
const BLUE = '#1f8fff';
const SOURCE = 'mlrn-user-location';

export function UserPuck() {
  const heading = useHeading();

  return (
    <>
      <Images images={{ 'heading-cone': HEADING_CONE }} />
      <UserLocation minDisplacement={3}>
        <Layer
          id="user-heading"
          type="symbol"
          source={SOURCE}
          layout={{
            'icon-image': 'heading-cone',
            'icon-rotate': heading ?? 0,
            'icon-rotation-alignment': 'map',
            'icon-pitch-alignment': 'map',
            'icon-allow-overlap': true,
            'icon-ignore-placement': true,
          }}
          paint={{ 'icon-opacity': heading === null ? 0 : 1 }}
        />
        <Layer
          id="user-dot"
          type="circle"
          source={SOURCE}
          paint={{
            'circle-radius': 8,
            'circle-color': BLUE,
            'circle-stroke-color': '#ffffff',
            'circle-stroke-width': 3,
          }}
        />
      </UserLocation>
    </>
  );
}
