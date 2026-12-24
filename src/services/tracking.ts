import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Location from 'expo-location';
import * as TaskManager from 'expo-task-manager';
import { AppState } from 'react-native';

import { distanceMeters, type LatLng } from '../utils/geo';
import { getPosition } from './locations';
import {
  deleteLocation,
  getBattery,
  getSharingState,
  hideLocation,
  recordZoneEvent,
  setSharingState,
  shareLocation,
  type SharingState,
  type TrackingMode,
} from './sharing';
import type { Zone } from './zones';

export const TRACKING_PRESETS: Record<
  TrackingMode,
  { accuracy: Location.Accuracy; distanceInterval: number; timeInterval: number }
> = {
  eco: { accuracy: Location.Accuracy.Balanced, distanceInterval: 100, timeInterval: 300_000 },
  balanced: { accuracy: Location.Accuracy.Balanced, distanceInterval: 40, timeInterval: 90_000 },
  realtime: { accuracy: Location.Accuracy.High, distanceInterval: 10, timeInterval: 10_000 },
};

const LOCATION_TASK = 'kloze-location';
const ZONES_TASK = 'kloze-zones';
const MODE_KEY = 'tracking-mode';
const REGISTERED_KEY = 'tracking-registered';
const ZONES_KEY = 'zones-registered';
const INSIDE_KEY = 'zones-inside';

const REALTIME_DURATION = 60 * 60_000;
const REALTIME_MIN_BATTERY = 15;
const REALTIME_HEARTBEAT = 60_000;

let lastShared: (LatLng & { at: number }) | null = null;
let hidden = false;
let operations: Promise<unknown> = Promise.resolve();

function exclusive<T>(operation: () => Promise<T>): Promise<T> {
  const result = operations.then(operation);
  operations = result.catch(() => {});
  return result;
}

const modeListeners = new Set<(mode: TrackingMode) => void>();

export function onModeChange(listener: (mode: TrackingMode) => void) {
  modeListeners.add(listener);
  return () => {
    modeListeners.delete(listener);
  };
}

async function hasBackgroundPermission() {
  return (await Location.getBackgroundPermissionsAsync()).granted;
}

async function preferredMode(): Promise<TrackingMode> {
  return (await AsyncStorage.getItem(MODE_KEY)) === 'eco' ? 'eco' : 'balanced';
}

export async function getMode(): Promise<TrackingMode> {
  return (await getSharingState())?.mode ?? preferredMode();
}

function notificationFor(mode: TrackingMode) {
  if (mode === 'eco') return undefined;
  return {
    notificationTitle:
      mode === 'realtime' ? 'Compartiendo en tiempo real' : 'Compartiendo tu ubicación',
    notificationBody: 'Tu círculo puede verte. Abre Kloze para desaparecer un rato.',
    notificationColor: '#e8452f',
  };
}

async function registerUpdates(mode: TrackingMode, withNotification: boolean) {
  await Location.startLocationUpdatesAsync(LOCATION_TASK, {
    ...TRACKING_PRESETS[mode],
    // Sin movimiento Android no despierta a la app, y Tiempo real no podría caducar:
    // su distancia mínima se aplica en shouldShare.
    ...(mode === 'realtime' && { distanceInterval: 0 }),
    foregroundService: withNotification ? notificationFor(mode) : undefined,
  });
  await AsyncStorage.setItem(REGISTERED_KEY, withNotification ? mode : `${mode}-background`);
}

async function stopUpdates() {
  await AsyncStorage.removeItem(REGISTERED_KEY);
  lastShared = null;
  if (await Location.hasStartedLocationUpdatesAsync(LOCATION_TASK)) {
    await Location.stopLocationUpdatesAsync(LOCATION_TASK);
  }
}

async function applyMode(state: SharingState, inForeground = true) {
  await setSharingState(state);
  const registered = await AsyncStorage.getItem(REGISTERED_KEY);
  const running = await Location.hasStartedLocationUpdatesAsync(LOCATION_TASK);
  if (!running || registered !== state.mode) await registerUpdates(state.mode, inForeground);
  modeListeners.forEach((listener) => listener(state.mode));
}

async function expireRealtime(state: SharingState): Promise<SharingState> {
  if (state.mode !== 'realtime') return state;
  const { battery } = await getBattery();
  const lowBattery = battery !== null && battery < REALTIME_MIN_BATTERY;
  if (!lowBattery && Date.now() < (state.realtimeUntil ?? 0)) return state;
  return { ...state, mode: 'balanced', realtimeUntil: null };
}

async function start(userId: string) {
  const current = await getSharingState();
  const state =
    current?.userId === userId
      ? await expireRealtime(current)
      : { userId, mode: await preferredMode(), realtimeUntil: null };
  if (state.mode === 'eco' && !(await hasBackgroundPermission())) state.mode = 'balanced';
  await applyMode(state);
}

async function shareCurrentPosition() {
  const { latitude, longitude } = await getPosition();
  await shareLocation({ lat: latitude, lng: longitude });
}

export async function startSharing(userId: string) {
  await exclusive(async () => {
    if (!hidden) await start(userId);
  });
  await shareCurrentPosition();
}

export function setMode(mode: TrackingMode) {
  return exclusive(async () => {
    if (mode !== 'balanced' && !(await hasBackgroundPermission())) {
      throw new Error('background_needed');
    }
    const state = await getSharingState();
    if (mode === 'realtime') {
      if (!state) throw new Error('not_sharing');
      const { battery } = await getBattery();
      if (battery !== null && battery < REALTIME_MIN_BATTERY) throw new Error('low_battery');
    } else {
      await AsyncStorage.setItem(MODE_KEY, mode);
    }
    if (!state) {
      modeListeners.forEach((listener) => listener(mode));
      return;
    }
    await applyMode({
      ...state,
      mode,
      realtimeUntil: mode === 'realtime' ? Date.now() + REALTIME_DURATION : null,
    });
  });
}

export function pauseSharing(userId: string) {
  return exclusive(async () => {
    await hideLocation(userId);
    hidden = true;
    await stopUpdates();
  });
}

export async function resumeSharing(userId: string) {
  await getPosition().catch(() => {
    throw new Error('location_unavailable');
  });
  await exclusive(async () => {
    try {
      await start(userId);
      await shareCurrentPosition();
      hidden = false;
    } catch (error) {
      await setSharingState(null);
      await stopUpdates();
      throw error;
    }
  });
}

export function leaveSharing(userId: string) {
  return exclusive(async () => {
    await deleteLocation(userId);
    await stopUpdates();
  });
}

export function stopTracking() {
  return exclusive(async () => {
    await setSharingState(null);
    await stopUpdates();
  });
}

export async function forgetDevice() {
  await stopTracking();
  await syncZones([]);
  hidden = false;
}

export async function syncZones(zones: Zone[]) {
  const regions = zones.map((zone) => ({
    identifier: zone.id,
    latitude: zone.lat,
    longitude: zone.lng,
    radius: zone.radius,
  }));
  const signature = JSON.stringify(regions);
  const started = await Location.hasStartedGeofencingAsync(ZONES_TASK);

  if (regions.length === 0) {
    if (started) await Location.stopGeofencingAsync(ZONES_TASK);
    await AsyncStorage.multiRemove([ZONES_KEY, INSIDE_KEY]);
    return;
  }
  if (!(await hasBackgroundPermission())) return;
  if (started && (await AsyncStorage.getItem(ZONES_KEY)) === signature) return;
  await Location.startGeofencingAsync(ZONES_TASK, regions);
  await AsyncStorage.setItem(ZONES_KEY, signature);
}

function shouldShare(mode: TrackingMode, position: LatLng) {
  if (mode !== 'realtime' || !lastShared) return true;
  return (
    distanceMeters(lastShared, position) >= TRACKING_PRESETS.realtime.distanceInterval ||
    Date.now() - lastShared.at >= REALTIME_HEARTBEAT
  );
}

TaskManager.defineTask<{ locations: Location.LocationObject[] }>(
  LOCATION_TASK,
  async ({ data, error }) => {
    const location = data?.locations.at(-1);
    if (error || !location) return;

    const state = await exclusive(async () => {
      const current = await getSharingState();
      if (!current) {
        await stopUpdates();
        return null;
      }
      const next = await expireRealtime(current);
      if (next !== current) await applyMode(next, AppState.currentState === 'active');
      return next;
    });
    if (!state) return;

    const position = { lat: location.coords.latitude, lng: location.coords.longitude };
    if (!shouldShare(state.mode, position)) return;
    await shareLocation(position).catch(() => {});
    lastShared = { ...position, at: Date.now() };
  },
);

let zoneUpdates: Promise<unknown> = Promise.resolve();

TaskManager.defineTask<{
  eventType: Location.GeofencingEventType;
  region: Location.LocationRegion;
}>(ZONES_TASK, ({ data, error }) => {
  if (error || !data?.region.identifier) return Promise.resolve();
  const { eventType, region } = data;
  const zoneId = region.identifier!;
  const inside = eventType === Location.GeofencingEventType.Enter;

  const update = zoneUpdates.then(async () => {
    const stored = await AsyncStorage.getItem(INSIDE_KEY);
    const known: Record<string, boolean> = stored ? JSON.parse(stored) : {};
    const previous = known[zoneId];
    if (previous === inside) return;
    await AsyncStorage.setItem(INSIDE_KEY, JSON.stringify({ ...known, [zoneId]: inside }));
    if (previous === undefined) return;
    await recordZoneEvent({
      zone_id: zoneId,
      event_type: inside ? 'enter_zone' : 'exit_zone',
      lat: region.latitude,
      lng: region.longitude,
      recorded_at: new Date().toISOString(),
    });
  });
  zoneUpdates = update.catch(() => {});
  return zoneUpdates;
});
