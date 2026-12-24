import { supabase } from './supabase';

export interface Zone {
  id: string;
  circleId: string;
  name: string;
  lat: number;
  lng: number;
  radius: number;
}

export interface ZoneActivity {
  id: number;
  userId: string;
  zoneId: string;
  entered: boolean;
  at: string;
}

export async function listZones(circleIds: string[]): Promise<Zone[]> {
  const { data, error } = await supabase
    .from('safe_zones')
    .select('id, group_id, name, lat, lng, radius_meters')
    .in('group_id', circleIds)
    .order('name');
  if (error) throw error;
  return data.map((row) => ({
    id: row.id,
    circleId: row.group_id,
    name: row.name,
    lat: row.lat,
    lng: row.lng,
    radius: row.radius_meters,
  }));
}

export async function createZone({ circleId, name, lat, lng, radius }: Omit<Zone, 'id'>) {
  const { error } = await supabase
    .from('safe_zones')
    .insert({ group_id: circleId, name: name.trim(), lat, lng, radius_meters: radius });
  if (error) throw error;
}

export async function deleteZone(id: string) {
  const { error } = await supabase.from('safe_zones').delete().eq('id', id);
  if (error) throw error;
}

export async function listTodayActivity(zoneIds: string[]): Promise<ZoneActivity[]> {
  if (zoneIds.length === 0) return [];
  const midnight = new Date();
  midnight.setHours(0, 0, 0, 0);
  const { data, error } = await supabase
    .from('location_history')
    .select('id, user_id, zone_id, event_type, recorded_at')
    .in('zone_id', zoneIds)
    .gte('recorded_at', midnight.toISOString())
    .order('recorded_at', { ascending: false })
    .limit(30);
  if (error) throw error;
  return data.map((row) => ({
    id: row.id,
    userId: row.user_id,
    zoneId: row.zone_id,
    entered: row.event_type === 'enter_zone',
    at: row.recorded_at,
  }));
}
