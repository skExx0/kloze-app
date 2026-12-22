import Ionicons from '@expo/vector-icons/Ionicons';
import type { ComponentProps } from 'react';
import { Pressable, StyleSheet } from 'react-native';

import { useTheme } from '../theme/ThemeProvider';
import { Text } from './Text';

interface Props {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'danger';
  icon?: ComponentProps<typeof Ionicons>['name'];
  disabled?: boolean;
}

export function Button({ label, onPress, variant = 'primary', icon, disabled }: Props) {
  const { theme } = useTheme();
  const { accent, onAccent, field, text, danger } = theme.colors;
  const color = { primary: onAccent, secondary: text, danger }[variant];

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: variant === 'primary' ? accent : field },
        pressed && styles.pressed,
        disabled && styles.disabled,
      ]}
    >
      {icon && <Ionicons name={icon} size={20} color={color} />}
      <Text style={[styles.label, { color }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 9,
    minHeight: 50,
    borderRadius: 25,
    paddingVertical: 12,
    paddingHorizontal: 22,
  },
  label: { fontSize: 16, fontWeight: '700', flexShrink: 1 },
  pressed: { opacity: 0.8 },
  disabled: { opacity: 0.45 },
});
