import { GeoJSONSource, Layer } from '@maplibre/maplibre-react-native';

import { useTheme } from '../theme/ThemeProvider';
import type { Route } from '../utils/route';

const BELOW_LABELS = 'highway_name_other';

export function RouteLine({ route }: { route: Route | null }) {
  const { theme } = useTheme();
  const { text, avatarBorder, logoDot } = theme.colors;
  const points = route?.segments.flat() ?? [];
  const ends = points.length > 0 ? [points[0], points[points.length - 1]] : [];

  return (
    <>
      <GeoJSONSource
        id="route"
        data={{
          type: 'Feature',
          properties: {},
          geometry: {
            type: 'MultiLineString',
            coordinates: (route?.segments ?? [])
              .filter((segment) => segment.length > 1)
              .map((segment) => segment.map(({ lng, lat }) => [lng, lat])),
          },
        }}
      >
        <Layer
          id="route-line"
          type="line"
          beforeId={BELOW_LABELS}
          layout={{ 'line-cap': 'round', 'line-join': 'round' }}
          paint={{ 'line-color': logoDot, 'line-width': 5 }}
        />
      </GeoJSONSource>
      <GeoJSONSource
        id="route-ends"
        data={{
          type: 'FeatureCollection',
          features: ends.map(({ lng, lat }, index) => ({
            type: 'Feature',
            properties: { last: index === 1 },
            geometry: { type: 'Point', coordinates: [lng, lat] },
          })),
        }}
      >
        <Layer
          id="route-ends-dots"
          type="circle"
          paint={{
            'circle-radius': 8,
            'circle-color': ['case', ['get', 'last'], logoDot, text],
            'circle-stroke-color': avatarBorder,
            'circle-stroke-width': 3,
          }}
        />
      </GeoJSONSource>
    </>
  );
}
