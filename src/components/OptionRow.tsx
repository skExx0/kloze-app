import Ionicons from '@expo/vector-icons/Ionicons';
import type { ComponentProps } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { useTheme } from '../theme/ThemeProvider';
import { Text } from './Text';

interface Props {
  icon: ComponentProps<typeof Ionicons>['name'];
  title: string;
  description: string;
  selected?: boolean;
  disabled?: boolean;
  onPress: () => void;
}

export function OptionRow({ icon, title, description, selected, disabled, onPress }: Props) {
  const { theme } = useTheme();

  return (
    <Pressable
      disabled={disabled}
      onPress={onPress}
      accessibilityRole={selected === undefined ? 'button' : 'radio'}
      accessibilityState={selected === undefined ? undefined : { checked: selected }}
      style={[
        styles.row,
        {
          backgroundColor: theme.colors.card,
          borderColor: selected ? theme.colors.accent : theme.colors.cardBorder,
        },
      ]}
    >
      <Ionicons
        name={icon}
        size={22}
        color={selected === false ? theme.colors.textMuted : theme.colors.accent}
      />
      <View style={styles.text}>
        <Text style={styles.title}>{title}</Text>
        <Text style={{ color: theme.colors.textMuted }}>{description}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    borderRadius: 22,
    borderWidth: 2,
    padding: 14,
  },
  text: { flex: 1, gap: 2 },
  title: { fontSize: 17, fontWeight: '700' },
});
