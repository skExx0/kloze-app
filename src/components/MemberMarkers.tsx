import { Marker } from '@maplibre/maplibre-react-native';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import type { LocationsByUser } from '../hooks/useCircleLocations';
import type { Member } from '../services/circles';
import { useTheme } from '../theme/ThemeProvider';
import { memberStatus } from './memberStatus';

interface Props {
  members: Member[];
  locations: LocationsByUser;
}

export function MemberMarkers({ members, locations }: Props) {
  const { theme } = useTheme();
  const [, refreshTimes] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => refreshTimes((n) => n + 1), 60_000);
    return () => clearInterval(timer);
  }, []);

  return members.map(({ userId, name }) => {
    const location = locations[userId];
    if (!location || location.lat === null || location.lng === null) return null;
    return (
      <Marker key={userId} id={userId} lngLat={[location.lng, location.lat]}>
        <View style={styles.marker} collapsable={false}>
          <View
            style={[
              styles.avatar,
              { backgroundColor: theme.colors.accent, borderColor: theme.colors.card },
            ]}
          >
            <Text style={[styles.initial, { color: theme.colors.onAccent }]}>
              {name.charAt(0).toUpperCase()}
            </Text>
          </View>
          <View style={[styles.label, { backgroundColor: theme.colors.card }]}>
            <Text style={[styles.name, { color: theme.colors.text }]}>{name}</Text>
            <Text style={[styles.status, { color: theme.colors.textMuted }]}>
              {memberStatus(location)}
            </Text>
          </View>
        </View>
      </Marker>
    );
  });
}

const styles = StyleSheet.create({
  marker: { alignItems: 'center', gap: 2 },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  initial: { fontSize: 16, fontWeight: '700' },
  label: { borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3, alignItems: 'center' },
  name: { fontSize: 12, fontWeight: '600' },
  status: { fontSize: 10 },
});
