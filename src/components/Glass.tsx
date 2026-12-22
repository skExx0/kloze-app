import { LinearGradient } from 'expo-linear-gradient';
import type { ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { useTheme } from '../theme/ThemeProvider';

interface Props {
  radius: number;
  panel?: boolean;
  opaque?: boolean;
  style?: StyleProp<ViewStyle>;
  children: ReactNode;
}

export function Glass({ radius, panel, opaque, style, children }: Props) {
  const { theme } = useTheme();
  const { colors } = theme;
  const corners = panel
    ? { borderTopLeftRadius: radius, borderTopRightRadius: radius }
    : { borderRadius: radius };

  return (
    <View
      style={[
        corners,
        {
          backgroundColor: opaque ? colors.background : panel ? colors.panel : colors.glass,
          borderColor: colors.glassBorder,
          borderWidth: 1,
          boxShadow: `0 6px 18px ${colors.shadow}`,
        },
        style,
      ]}
    >
      <LinearGradient
        pointerEvents="none"
        colors={[colors.sheen, 'transparent']}
        end={{ x: 0.3, y: panel ? 0.4 : 1 }}
        style={[StyleSheet.absoluteFill, corners]}
      />
      {children}
    </View>
  );
}
