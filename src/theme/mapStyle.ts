import type { StyleSpecification } from '@maplibre/maplibre-react-native';

import base from './mapBase.json';

export interface MapPalette {
  land: string;
  road: string;
  mainRoad: string;
  water: string;
  park: string;
  building: string;
  label: string;
  halo: string;
}

export function buildMapStyle(palette: MapPalette): StyleSpecification {
  const json = JSON.stringify(base).replace(
    /"@(\w+)"/g,
    (_, key: keyof MapPalette) => `"${palette[key]}"`,
  );
  return JSON.parse(json);
}
