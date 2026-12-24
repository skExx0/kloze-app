import type { RealtimeChannel } from '@supabase/supabase-js';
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
  approximate?: boolean;
}

export interface LocationSource {
  exact: string[];
  approximate: string[];
}

const COLUMNS = 'user_id, lat, lng, battery, is_charging, is_paused, updated_at';

export async function getPosition() {
  const position =
    (await Location.getLastKnownPositionAsync({ maxAge: 60_000 })) ??
    (await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced }));
  return position.coords;
}

export async function getCurrentLngLat(): Promise<[number, number]> {
  const { longitude, latitude } = await getPosition();
  return [longitude, latitude];
}

async function fetchFrom(table: string, userIds: string[]): Promise<MemberLocation[]> {
  if (userIds.length === 0) return [];
  const { data, error } = await supabase
    .from(table)
    .select(COLUMNS)
    .in('user_id', userIds)
    .overrideTypes<MemberLocation[], { merge: false }>();
  if (error) throw error;
  return data;
}

export async function fetchLocations(source: LocationSource): Promise<MemberLocation[]> {
  const [exact, approximate] = await Promise.all([
    fetchFrom('last_locations', source.exact),
    fetchFrom('approximate_locations', source.approximate),
  ]);
  return [...exact, ...approximate.map((location) => ({ ...location, approximate: true }))];
}

let channelQueue: Promise<unknown> = Promise.resolve();

export function subscribeToCircle(
  circleId: string,
  source: LocationSource,
  onLocation: (location: MemberLocation) => void,
  onReady: () => void,
) {
  let closed = false;
  let channel: RealtimeChannel | undefined;

  channelQueue = channelQueue.then(() => {
    if (closed) return;
    channel = supabase.channel(`group:${circleId}`);

    const listen = (table: string, userIds: string[], approximate: boolean) => {
      if (userIds.length === 0) return;
      channel?.on<MemberLocation>(
        'postgres_changes',
        { event: '*', schema: 'public', table, filter: `user_id=in.(${userIds.join(',')})` },
        ({ eventType, new: location }) => {
          if (!closed && eventType !== 'DELETE') onLocation({ ...location, approximate });
        },
      );
    };
    listen('last_locations', source.exact, false);
    listen('approximate_locations', source.approximate, true);

    channel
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
