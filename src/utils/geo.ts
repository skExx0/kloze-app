const EARTH_RADIUS = 6_371_000;
const CIRCLE_POINTS = 64;

const toRadians = (degrees: number) => (degrees * Math.PI) / 180;
const toDegrees = (radians: number) => (radians * 180) / Math.PI;

export interface LatLng {
  lat: number;
  lng: number;
}

export function distanceMeters(a: LatLng, b: LatLng) {
  const dLat = toRadians(b.lat - a.lat);
  const dLng = toRadians(b.lng - a.lng);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(a.lat)) * Math.cos(toRadians(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_RADIUS * Math.asin(Math.sqrt(h));
}

export function circlePolygon({ lat, lng }: LatLng, radius: number): [number, number][] {
  const dLat = toDegrees(radius / EARTH_RADIUS);
  const dLng = dLat / Math.cos(toRadians(lat));
  return Array.from({ length: CIRCLE_POINTS + 1 }, (_, index) => {
    const angle = (2 * Math.PI * index) / CIRCLE_POINTS;
    return [lng + dLng * Math.cos(angle), lat + dLat * Math.sin(angle)];
  });
}
