import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { TABS, type TabId } from '../tabs';
import { useTheme } from '../theme/ThemeProvider';

export const TAB_BAR_HEIGHT = 60;

interface Props {
  active: TabId;
  bottomInset: number;
  onChange: (tab: TabId) => void;
}

export function TabBar({ active, bottomInset, onChange }: Props) {
  const { theme } = useTheme();

  return (
    <View
      style={[
        styles.bar,
        {
          height: TAB_BAR_HEIGHT + bottomInset,
          paddingBottom: bottomInset,
          backgroundColor: theme.colors.card,
          borderTopColor: theme.colors.border,
        },
      ]}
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
            <Text style={[styles.label, { color }]}>{label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  tab: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 2 },
  label: { fontSize: 11, fontWeight: '600' },
});
