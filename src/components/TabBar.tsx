import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet } from 'react-native';

import { TABS, type TabId } from '../tabs';
import { useTheme } from '../theme/ThemeProvider';
import { Glass } from './Glass';
import { Text } from './Text';

const HEIGHT = 64;
const MARGIN = 12;

export const TAB_BAR_SPACE = HEIGHT + MARGIN;

interface Props {
  active: TabId;
  bottomInset: number;
  onChange: (tab: TabId) => void;
}

export function TabBar({ active, bottomInset, onChange }: Props) {
  const { theme } = useTheme();

  return (
    <Glass
      radius={HEIGHT / 2}
      opaque={active !== 'map'}
      style={[styles.bar, { bottom: bottomInset + MARGIN }]}
    >
      {TABS.map(({ id, label, icon }) => {
        const color = id === active ? theme.colors.accent : theme.colors.textMuted;
        return (
          <Pressable
            key={id}
            style={styles.tab}
            onPress={() => onChange(id)}
            accessibilityRole="tab"
            accessibilityState={{ selected: id === active }}
          >
            <Ionicons name={icon} size={22} color={color} />
            <Text numberOfLines={1} style={[styles.label, { color }]}>
              {label}
            </Text>
          </Pressable>
        );
      })}
    </Glass>
  );
}

const styles = StyleSheet.create({
  bar: {
    position: 'absolute',
    left: MARGIN,
    right: MARGIN,
    height: HEIGHT,
    flexDirection: 'row',
    paddingHorizontal: 8,
  },
  tab: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 2 },
  label: { fontSize: 12, fontWeight: '600' },
});
