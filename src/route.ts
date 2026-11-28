import routeRaw from './data/route-brno-svitavy.geojson?raw';

export type LngLat = [number, number];

export interface Route {
  coords: LngLat[];
  /** Cumulative distance in meters at each coordinate. */
  cumulative: number[];
  length: number;
  geojson: GeoJSON.FeatureCollection<GeoJSON.LineString>;
}

const EARTH_RADIUS = 6371008.8;
const toRad = (deg: number) => (deg * Math.PI) / 180;
const toDeg = (rad: number) => (rad * 180) / Math.PI;

function haversine(a: LngLat, b: LngLat): number {
  const dLat = toRad(b[1] - a[1]);
  const dLon = toRad(b[0] - a[0]);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a[1])) * Math.cos(toRad(b[1])) * Math.sin(dLon / 2) ** 2;
  return 2 * EARTH_RADIUS * Math.asin(Math.sqrt(h));
}

/** Initial bearing from a to b in degrees, 0 = north, clockwise. */
export function bearing(a: LngLat, b: LngLat): number {
  const lat1 = toRad(a[1]);
  const lat2 = toRad(b[1]);
  const dLon = toRad(b[0] - a[0]);
  const y = Math.sin(dLon) * Math.cos(lat2);
  const x = Math.cos(lat1) * Math.sin(lat2) - Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLon);
  return (toDeg(Math.atan2(y, x)) + 360) % 360;
}

export function loadRoute(): Route {
  const geojson = JSON.parse(routeRaw) as GeoJSON.FeatureCollection<GeoJSON.LineString>;
  const coords = geojson.features[0].geometry.coordinates as LngLat[];
  const cumulative = [0];
  for (let i = 1; i < coords.length; i++) {
    cumulative.push(cumulative[i - 1] + haversine(coords[i - 1], coords[i]));
  }
  return { coords, cumulative, length: cumulative[cumulative.length - 1], geojson };
}

/** Point on the route at given distance from start (clamped). */
export function pointAt(route: Route, distance: number): LngLat {
  const { coords, cumulative } = route;
  if (distance <= 0) return coords[0];
  if (distance >= route.length) return coords[coords.length - 1];
  // Binary search for the segment containing `distance`.
  let lo = 0;
  let hi = cumulative.length - 1;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (cumulative[mid] <= distance) lo = mid;
    else hi = mid;
  }
  const segLength = cumulative[hi] - cumulative[lo];
  const t = segLength === 0 ? 0 : (distance - cumulative[lo]) / segLength;
  const a = coords[lo];
  const b = coords[hi];
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
}
