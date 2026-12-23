import { ViewAnnotation, type ViewAnnotationRef } from '@maplibre/maplibre-react-native';
import { useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import type { LocationsByUser } from '../hooks/useCircleLocations';
import type { Member } from '../services/circles';
import { useTheme } from '../theme/ThemeProvider';
import { Avatar } from './Avatar';
import { memberStatus } from './memberStatus';
import { Text } from './Text';

const AVATAR_SIZE = 60;

interface MarkerProps {
  id: string;
  name: string;
  index: number;
  lngLat: [number, number];
  battery: number | null;
  status: string;
  onPress: () => void;
}

function MemberMarker({ id, name, index, lngLat, battery, status, onPress }: MarkerProps) {
  const { theme } = useTheme();
  const annotation = useRef<ViewAnnotationRef>(null);

  useEffect(() => {
    const frame = requestAnimationFrame(() => annotation.current?.refresh());
    return () => cancelAnimationFrame(frame);
  }, [name, index, battery, status, theme]);

  return (
    <ViewAnnotation
      ref={annotation}
      id={id}
      lngLat={lngLat}
      anchor="top"
      offset={[0, -AVATAR_SIZE / 2]}
      onPress={(event) => {
        event.stopPropagation();
        onPress();
      }}
    >
      <View style={styles.marker} collapsable={false}>
        <Avatar name={name} index={index} size={AVATAR_SIZE} battery={battery} />
        <View style={styles.tag}>
          <Text style={styles.name}>
            {name} <Text style={styles.time}>{status}</Text>
          </Text>
        </View>
      </View>
    </ViewAnnotation>
  );
}

interface Props {
  selfId: string;
  members: Member[];
  locations: LocationsByUser;
  onSelect: (userId: string) => void;
}

export function MemberMarkers({ selfId, members, locations, onSelect }: Props) {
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
      <MemberMarker
        key={userId}
        id={userId}
        name={name}
        index={index}
        lngLat={[location.lng, location.lat]}
        battery={location.battery}
        status={memberStatus(location).toLowerCase()}
        onPress={() => onSelect(userId)}
      />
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
