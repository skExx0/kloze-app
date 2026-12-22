import { Text as NativeText, type TextProps } from 'react-native';

import { useTheme } from '../theme/ThemeProvider';
import { FONT_FAMILY } from '../theme/themes';

export function Text({ style, ...props }: TextProps) {
  const { theme } = useTheme();
  return (
    <NativeText {...props} style={[{ fontFamily: FONT_FAMILY, color: theme.colors.text }, style]} />
  );
}
