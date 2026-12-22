import type { MemberLocation } from '../services/locations';

function timeAgo(timestamp: string) {
  const minutes = Math.floor((Date.now() - new Date(timestamp).getTime()) / 60_000);
  if (minutes < 1) return 'Ahora';
  if (minutes < 60) return `Hace ${minutes} min`;
  const hours = Math.floor(minutes / 60);
  return hours < 24 ? `Hace ${hours} h` : `Hace ${Math.floor(hours / 24)} d`;
}

export function memberStatus(location: MemberLocation | undefined) {
  if (!location) return 'Sin ubicación';
  if (location.is_paused) return 'En pausa';
  const time = timeAgo(location.updated_at);
  if (location.battery === null) return time;
  return `${time} · ${location.battery} %${location.is_charging ? ' ⚡' : ''}`;
}
