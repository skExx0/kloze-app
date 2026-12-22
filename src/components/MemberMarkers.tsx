import { Marker } from '@maplibre/maplibre-react-native';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import type { LocationsByUser } from '../hooks/useCircleLocations';
import type { Member } from '../services/circles';
import { Avatar } from './Avatar';
import { memberStatus } from './memberStatus';
import { Text } from './Text';

interface Props {
  selfId: string;
  members: Member[];
  locations: LocationsByUser;
}

export function MemberMarkers({ selfId, members, locations }: Props) {
  const [, refreshTimes] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => refreshTimes((n) => n + 1), 60_000);
    return () => clearInterval(timer);
  }, []);

  return members.map(({ userId, name }, index) => {
    const location = locations[userId];
    if (userId === selfId || !location || location.lat === null || location.lng === null) {
      return null;
    }
    return (
      <Marker key={userId} id={userId} lngLat={[location.lng, location.lat]}>
        <View style={styles.marker} collapsable={false}>
          <Avatar name={name} index={index} size={60} battery={location.battery} />
          <View style={styles.tag}>
            <Text style={styles.name}>
              {name} <Text style={styles.time}>{memberStatus(location).toLowerCase()}</Text>
            </Text>
          </View>
        </View>
      </Marker>
    );
  });
}

const styles = StyleSheet.create({
  marker: { alignItems: 'center' },
  tag: {
    marginTop: -8,
    backgroundColor: '#ffffff',
    borderRadius: 14,
    paddingHorizontal: 11,
    paddingVertical: 4,
  },
  name: { fontSize: 14, fontWeight: '700', color: '#17171a' },
  time: { fontSize: 14, fontWeight: '400', color: '#17171a' },
});
