import { distanceMeters, type LatLng } from './geo';

const MAX_GAP_TIME = 15 * 60_000;
const MAX_GAP_DISTANCE = 1000;

export interface RoutePoint extends LatLng {
  at: string;
}

export interface Route {
  segments: RoutePoint[][];
  meters: number;
}

export function buildRoute(points: RoutePoint[]): Route {
  const segments: RoutePoint[][] = [];
  let meters = 0;

  points.forEach((point, index) => {
    const previous = points[index - 1];
    if (!previous) {
      segments.push([point]);
      return;
    }
    const distance = distanceMeters(previous, point);
    const elapsed = new Date(point.at).getTime() - new Date(previous.at).getTime();
    if (elapsed > MAX_GAP_TIME && distance > MAX_GAP_DISTANCE) {
      segments.push([point]);
      return;
    }
    segments[segments.length - 1].push(point);
    meters += distance;
  });

  return { segments, meters };
}
