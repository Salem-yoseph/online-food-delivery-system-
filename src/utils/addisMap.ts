import type { OrderStatus } from '../types';

export interface LatLng {
  lat: number;
  lng: number;
}

const ADDIS_HUBS: Array<{ keywords: string[]; coords: LatLng; label: string }> = [
  { keywords: ['bole atlas', 'atlas'], coords: { lat: 9.0052, lng: 38.7809 }, label: 'Bole Atlas' },
  { keywords: ['bole medhanialem', 'medhanialem'], coords: { lat: 8.9983, lng: 38.7876 }, label: 'Bole Medhanialem' },
  { keywords: ['bole'], coords: { lat: 8.9955, lng: 38.7892 }, label: 'Bole' },
  { keywords: ['kazanchis'], coords: { lat: 9.0169, lng: 38.7689 }, label: 'Kazanchis' },
  { keywords: ['piassa', 'churchill'], coords: { lat: 9.0331, lng: 38.7501 }, label: 'Piassa' },
  { keywords: ['cmc', 'ayat'], coords: { lat: 9.0218, lng: 38.8548 }, label: 'CMC' },
  { keywords: ['sarbet'], coords: { lat: 8.9978, lng: 38.7385 }, label: 'Sarbet' },
  { keywords: ['akaki', 'kaliti'], coords: { lat: 8.8958, lng: 38.7895 }, label: 'Akaki Kaliti' },
  { keywords: ['megenagna'], coords: { lat: 9.0205, lng: 38.8024 }, label: 'Megenagna' },
  { keywords: ['arat kilo', '4 kilo'], coords: { lat: 9.033, lng: 38.7634 }, label: 'Arat Kilo' },
  { keywords: ['gerji'], coords: { lat: 9.0012, lng: 38.8142 }, label: 'Gerji' },
  { keywords: ['old airport'], coords: { lat: 8.9922, lng: 38.7295 }, label: 'Old Airport' },
];

const DEFAULT_ADDIS_CENTER: LatLng = { lat: 9.0108, lng: 38.7613 }; // Meskel Square

function hashString(input: string): number {
  let hash = 0;
  for (let i = 0; i < input.length; i += 1) {
    hash = (hash * 31 + input.charCodeAt(i)) | 0;
  }
  return Math.abs(hash);
}

export function resolveAddisCoords(
  addressOrName: string,
  salt = '',
  ensureOffsetFrom?: LatLng
): LatLng {
  const lower = addressOrName.toLowerCase();
  const matched = ADDIS_HUBS.find((hub) =>
    hub.keywords.some((kw) => lower.includes(kw))
  );

  const base = matched ? { ...matched.coords } : { ...DEFAULT_ADDIS_CENTER };
  const h = hashString(`${addressOrName}:${salt}`);
  // Subtle deterministic offset (~200-500m) so pins in the same neighborhood remain distinct
  let lat = base.lat + (((h % 17) - 8) * 0.0007);
  let lng = base.lng + ((((h >> 4) % 17) - 8) * 0.0007);

  if (
    ensureOffsetFrom &&
    Math.abs(lat - ensureOffsetFrom.lat) < 0.004 &&
    Math.abs(lng - ensureOffsetFrom.lng) < 0.004
  ) {
    lat += 0.0095;
    lng -= 0.011;
  }

  return { lat, lng };
}

/**
 * Build a multi-point route polyline across Addis Ababa between pickup and dropoff.
 */
export function buildAddisRoute(pickup: LatLng, dropoff: LatLng): LatLng[] {
  const midLat = (pickup.lat + dropoff.lat) / 2;
  const midLng = (pickup.lng + dropoff.lng) / 2;
  const dLat = dropoff.lat - pickup.lat;
  const dLng = dropoff.lng - pickup.lng;

  // Curve slightly to reflect urban road segments rather than a single flat line
  const cp1: LatLng = {
    lat: pickup.lat + dLat * 0.33 + dLng * 0.08,
    lng: pickup.lng + dLng * 0.33 - dLat * 0.08,
  };
  const mid: LatLng = {
    lat: midLat + dLng * 0.04,
    lng: midLng - dLat * 0.04,
  };
  const cp2: LatLng = {
    lat: pickup.lat + dLat * 0.68 - dLng * 0.06,
    lng: pickup.lng + dLng * 0.68 + dLat * 0.06,
  };

  return [pickup, cp1, mid, cp2, dropoff];
}

/**
 * Interpolate a point along a polyline for progress in [0, 1].
 */
export function interpolateAlongRoute(route: LatLng[], progress: number): LatLng {
  if (route.length === 0) return DEFAULT_ADDIS_CENTER;
  if (route.length === 1 || progress <= 0) return route[0];
  if (progress >= 1) return route[route.length - 1];

  const segmentCount = route.length - 1;
  const scaled = progress * segmentCount;
  const idx = Math.min(segmentCount - 1, Math.floor(scaled));
  const localT = scaled - idx;

  const start = route[idx];
  const end = route[idx + 1];

  return {
    lat: start.lat + (end.lat - start.lat) * localT,
    lng: start.lng + (end.lng - start.lng) * localT,
  };
}

export function getStatusBaselineProgress(status: OrderStatus): number {
  switch (status) {
    case 'Pending':
      return 0.02;
    case 'Preparing':
      return 0.2;
    case 'Out for Delivery':
      return 0.68;
    case 'Delivered':
      return 1;
    case 'Cancelled':
      return 0;
  }
}

export function getEstimatedMinutes(status: OrderStatus, progress: number): number {
  if (status === 'Delivered' || status === 'Cancelled') return 0;
  if (status === 'Pending') return 28;
  if (status === 'Preparing') return 20;
  return Math.max(1, Math.round((1 - progress) * 28));
}
