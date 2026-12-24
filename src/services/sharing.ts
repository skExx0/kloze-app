import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Battery from 'expo-battery';

import { distanceMeters, type LatLng } from '../utils/geo';
import { supabase } from './supabase';

export type TrackingMode = 'eco' | 'balanced' | 'realtime';

export interface SharingState {
  userId: string;
  mode: TrackingMode;
  realtimeUntil: number | null;
}

export interface ZoneEvent {
  zone_id: string;
  event_type: 'enter_zone' | 'exit_zone';
  lat: number;
  lng: number;
  recorded_at: string;
}

const STATE_KEY = 'sharing-state';
const PENDING_EVENTS_KEY = 'pending-zone-events';
const HISTORY_INTERVAL = 85_000;
const HISTORY_DISTANCE = 40;

let writes: Promise<unknown> = Promise.resolve();
let lastHistoryPoint: (LatLng & { at: number }) | null = null;

function enqueueWrite(task: () => Promise<void>) {
  const result = writes.then(task);
  writes = result.catch(() => {});
  return result;
}

export async function getSharingState(): Promise<SharingState | null> {
  const stored = await AsyncStorage.getItem(STATE_KEY);
  return stored ? JSON.parse(stored) : null;
}

export async function setSharingState(state: SharingState | null) {
  if (state) {
    await AsyncStorage.setItem(STATE_KEY, JSON.stringify(state));
    return;
  }
  lastHistoryPoint = null;
  await AsyncStorage.multiRemove([STATE_KEY, PENDING_EVENTS_KEY]);
}

export async function getBattery() {
  const { batteryLevel, batteryState } = await Battery.getPowerStateAsync();
  return {
    battery: batteryLevel < 0 ? null : Math.round(batteryLevel * 100),
    is_charging:
      batteryState === Battery.BatteryState.CHARGING || batteryState === Battery.BatteryState.FULL,
  };
}

async function recordHistory(userId: string, position: LatLng) {
  const now = Date.now();
  if (
    lastHistoryPoint &&
    (now - lastHistoryPoint.at < HISTORY_INTERVAL ||
      distanceMeters(lastHistoryPoint, position) < HISTORY_DISTANCE)
  ) {
    return;
  }
  const { error } = await supabase
    .from('location_history')
    .insert({ user_id: userId, ...position });
  if (error) throw error;
  lastHistoryPoint = { ...position, at: now };
}

export function shareLocation(position: LatLng) {
  return enqueueWrite(async () => {
    const power = await getBattery();
    const state = await getSharingState();
    if (!state) return;
    const { error } = await supabase.from('last_locations').upsert({
      user_id: state.userId,
      ...position,
      ...power,
      is_paused: false,
      tracking_mode: state.mode,
    });
    if (error) throw error;
    await recordHistory(state.userId, position);
    await sendPendingEvents(state.userId);
  });
}

async function sendPendingEvents(userId: string) {
  const stored = await AsyncStorage.getItem(PENDING_EVENTS_KEY);
  if (!stored) return;
  const events: ZoneEvent[] = JSON.parse(stored);
  const { error } = await supabase
    .from('location_history')
    .insert(events.map((event) => ({ user_id: userId, ...event })));
  if (error && !error.code) throw error;
  await AsyncStorage.removeItem(PENDING_EVENTS_KEY);
}

export function recordZoneEvent(event: ZoneEvent) {
  return enqueueWrite(async () => {
    const state = await getSharingState();
    if (!state) return;
    const stored = await AsyncStorage.getItem(PENDING_EVENTS_KEY);
    const events: ZoneEvent[] = stored ? JSON.parse(stored) : [];
    await AsyncStorage.setItem(PENDING_EVENTS_KEY, JSON.stringify([...events, event]));
    await sendPendingEvents(state.userId);
  });
}

export async function loadPaused(userId: string): Promise<boolean> {
  const { data, error } = await supabase
    .from('last_locations')
    .select('is_paused')
    .eq('user_id', userId)
    .maybeSingle();
  if (error) throw error;
  return data?.is_paused ?? false;
}

async function stopAnd(write: () => Promise<void>) {
  const previous = await getSharingState();
  await setSharingState(null);
  try {
    await enqueueWrite(write);
  } catch (error) {
    await setSharingState(previous);
    throw error;
  }
}

export function hideLocation(userId: string) {
  return stopAnd(async () => {
    const { error } = await supabase
      .from('last_locations')
      .upsert({ user_id: userId, lat: null, lng: null, is_paused: true });
    if (error) throw error;
  });
}

export function deleteLocation(userId: string) {
  return stopAnd(async () => {
    const { error } = await supabase
      .from('last_locations')
      .delete()
      .eq('user_id', userId)
      .eq('is_paused', false);
    if (error) throw error;
  });
}
