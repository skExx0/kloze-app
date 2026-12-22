import { StyleSheet, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import { useTheme } from '../theme/ThemeProvider';
import { PERSON_COLORS } from '../theme/themes';
import { Text } from './Text';

const RING_WIDTH = 4;
const LOW_BATTERY = 20;

interface Props {
  name: string;
  index: number;
  size: number;
  battery: number | null;
}

export function Avatar({ name, index, size, battery }: Props) {
  const { theme } = useTheme();
  const radius = (size - RING_WIDTH) / 2;
  const circumference = 2 * Math.PI * radius;
  const ring = {
    cx: size / 2,
    cy: size / 2,
    r: radius,
    strokeWidth: RING_WIDTH,
    fill: 'none',
  };

  return (
    <View style={{ width: size, height: size }}>
      <Svg width={size} height={size} style={styles.ring}>
        <Circle {...ring} stroke={theme.colors.ringTrack} />
        {battery !== null && (
          <Circle
            {...ring}
            stroke={battery < LOW_BATTERY ? theme.colors.danger : theme.colors.accent}
            strokeDasharray={[(circumference * battery) / 100, circumference]}
          />
        )}
      </Svg>
      <View
        style={[
          styles.face,
          {
            borderRadius: size / 2,
            backgroundColor: PERSON_COLORS[index % PERSON_COLORS.length],
            borderColor: theme.colors.avatarBorder,
          },
        ]}
      >
        <Text style={[styles.initial, { fontSize: size * 0.4 }]}>
          {name.charAt(0).toUpperCase()}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  ring: { position: 'absolute', transform: [{ rotate: '-90deg' }] },
  face: {
    position: 'absolute',
    inset: RING_WIDTH,
    borderWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  initial: { color: '#ffffff', fontWeight: '800' },
});
