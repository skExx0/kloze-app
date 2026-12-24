import { GeoJSONSource, Layer } from '@maplibre/maplibre-react-native';

import { circlePolygon } from '../utils/geo';

export interface CircleShape {
  id: string;
  lat: number;
  lng: number;
  radius: number;
}

const BELOW_LABELS = 'highway_name_other';

interface Props {
  id: string;
  color: string;
  circles: CircleShape[];
}

export function MapCircles({ id, color, circles }: Props) {
  return (
    <GeoJSONSource
      id={id}
      data={{
        type: 'FeatureCollection',
        features: circles.map((circle) => ({
          type: 'Feature',
          id: circle.id,
          properties: {},
          geometry: { type: 'Polygon', coordinates: [circlePolygon(circle, circle.radius)] },
        })),
      }}
    >
      <Layer
        id={`${id}-fill`}
        type="fill"
        beforeId={BELOW_LABELS}
        paint={{ 'fill-color': color, 'fill-opacity': 0.16 }}
      />
      <Layer
        id={`${id}-line`}
        type="line"
        beforeId={BELOW_LABELS}
        paint={{ 'line-color': color, 'line-width': 2 }}
      />
    </GeoJSONSource>
  );
}
