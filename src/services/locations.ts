import type { RealtimeChannel } from '@supabase/supabase-js';
import * as Battery from 'expo-battery';
import * as Location from 'expo-location';

import { supabase } from './supabase';

export interface MemberLocation {
  user_id: string;
  lat: number | null;
  lng: number | null;
  battery: number | null;
  is_charging: boolean;
  is_paused: boolean;
  updated_at: string;
}

const COLUMNS = 'user_id, lat, lng, battery, is_charging, is_paused, updated_at';

let sharing = false;
let writes: Promise<unknown> = Promise.resolve();

function enqueueWrite(task: () => Promise<void>) {
  const result = writes.then(task);
  writes = result.catch(() => {});
  return result;
}

async function getPosition() {
  const position =
    (await Location.getLastKnownPositionAsync({ maxAge: 60_000 })) ??
    (await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced }));
  return position.coords;
}

export async function getCurrentLngLat(): Promise<[number, number]> {
  const { longitude, latitude } = await getPosition();
  return [longitude, latitude];
}

async function getBattery() {
  const { batteryLevel, batteryState } = await Battery.getPowerStateAsync();
  return {
    battery: batteryLevel < 0 ? null : Math.round(batteryLevel * 100),
    is_charging:
      batteryState === Battery.BatteryState.CHARGING || batteryState === Battery.BatteryState.FULL,
  };
}

function shareLocation(userId: string, { latitude, longitude }: Location.LocationObjectCoords) {
  return enqueueWrite(async () => {
    const power = await getBattery();
    if (!sharing) return;
    const { error } = await supabase
      .from('last_locations')
      .upsert({ user_id: userId, lat: latitude, lng: longitude, is_paused: false, ...power });
    if (error) throw error;
  });
}

export async function loadPaused(userId: string): Promise<boolean> {
  const { data, error } = await supabase
    .from('last_locations')
    .select('is_paused')
    .eq('user_id', userId)
    .maybeSingle();
  if (error) throw error;
  const paused = data?.is_paused ?? false;
  sharing = !paused;
  return paused;
}

async function stopAnd(write: () => Promise<void>) {
  const wasSharing = sharing;
  sharing = false;
  try {
    await enqueueWrite(write);
  } catch (error) {
    sharing = wasSharing;
    throw error;
  }
}

export function pauseSharing(userId: string) {
  return stopAnd(async () => {
    const { error } = await supabase
      .from('last_locations')
      .upsert({ user_id: userId, lat: null, lng: null, is_paused: true });
    if (error) throw error;
  });
}

export async function resumeSharing(userId: string) {
  const coords = await getPosition().catch(() => {
    throw new Error('location_unavailable');
  });
  sharing = true;
  try {
    await shareLocation(userId, coords);
  } catch (error) {
    sharing = false;
    throw error;
  }
}

export function stopSharing(userId: string) {
  return stopAnd(async () => {
    const { error } = await supabase
      .from('last_locations')
      .delete()
      .eq('user_id', userId)
      .eq('is_paused', false);
    if (error) throw error;
  });
}

export function watchAndShare(userId: string) {
  let stopped = false;
  let subscription: Location.LocationSubscription | undefined;

  Location.watchPositionAsync(
    { accuracy: Location.Accuracy.Balanced, distanceInterval: 40, timeInterval: 90_000 },
    ({ coords }) => {
      if (!stopped) shareLocation(userId, coords).catch(() => {});
    },
  )
    .then((result) => {
      if (stopped) result.remove();
      else subscription = result;
    })
    .catch(() => {});

  return () => {
    stopped = true;
    subscription?.remove();
  };
}

export async function fetchLocations(userIds: string[]): Promise<MemberLocation[]> {
  const { data, error } = await supabase
    .from('last_locations')
    .select(COLUMNS)
    .in('user_id', userIds);
  if (error) throw error;
  return data;
}

let channelQueue: Promise<unknown> = Promise.resolve();

export function subscribeToCircle(
  circleId: string,
  userIds: string[],
  onLocation: (location: MemberLocation) => void,
  onReady: () => void,
) {
  let closed = false;
  let channel: RealtimeChannel | undefined;

  channelQueue = channelQueue.then(() => {
    if (closed) return;
    channel = supabase
      .channel(`group:${circleId}`)
      .on<MemberLocation>(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'last_locations',
          filter: `user_id=in.(${userIds.join(',')})`,
        },
        ({ eventType, new: location }) => {
          if (!closed && eventType !== 'DELETE') onLocation(location);
        },
      )
      .on('system', {}, ({ status }) => {
        if (!closed && status === 'ok') onReady();
      })
      .subscribe();
  });

  return () => {
    closed = true;
    channelQueue = channelQueue
      .then(() => channel && supabase.removeChannel(channel))
      .catch(() => {});
  };
}
