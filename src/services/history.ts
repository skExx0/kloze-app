import { supabase } from './supabase';

export const MAX_HISTORY_DAYS = 30;
const DEFAULT_HISTORY_DAYS = 1;
const PAGE_SIZE = 1000;

export interface HistoryEntry {
  type: 'point' | 'enter_zone' | 'exit_zone';
  zoneId: string | null;
  lat: number;
  lng: number;
  at: string;
}

export function startOfDay(daysAgo: number) {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  date.setDate(date.getDate() - daysAgo);
  return date;
}

export async function listHistory(userId: string, daysAgo: number): Promise<HistoryEntry[]> {
  const entries: HistoryEntry[] = [];
  for (let from = 0; ; from += PAGE_SIZE) {
    const { data, error } = await supabase
      .from('location_history')
      .select('id, event_type, zone_id, lat, lng, recorded_at')
      .eq('user_id', userId)
      .gte('recorded_at', startOfDay(daysAgo).toISOString())
      .lt('recorded_at', startOfDay(daysAgo - 1).toISOString())
      .order('recorded_at')
      .order('id')
      .range(from, from + PAGE_SIZE - 1);
    if (error) throw error;
    entries.push(
      ...data.map((row) => ({
        type: row.event_type,
        zoneId: row.zone_id,
        lat: row.lat,
        lng: row.lng,
        at: row.recorded_at,
      })),
    );
    if (data.length < PAGE_SIZE) return entries;
  }
}

export async function getHistoryDays(userId: string): Promise<number> {
  const { data, error } = await supabase
    .from('user_settings')
    .select('history_days')
    .eq('user_id', userId)
    .maybeSingle();
  if (error) throw error;
  return data?.history_days ?? DEFAULT_HISTORY_DAYS;
}

export async function setHistoryDays(userId: string, days: number) {
  const { error } = await supabase
    .from('user_settings')
    .upsert({ user_id: userId, history_days: days });
  if (error) throw error;
}

export async function deleteHistory(userId: string) {
  const { error } = await supabase.from('location_history').delete().eq('user_id', userId);
  if (error) throw error;
}
