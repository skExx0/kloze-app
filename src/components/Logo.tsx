import Svg, { Circle, Path } from 'react-native-svg';

import { useTheme } from '../theme/ThemeProvider';

export function Logo({ size }: { size: number }) {
  const { theme } = useTheme();

  return (
    <Svg width={size} height={size} viewBox="34 27 54 54">
      <Path
        d="M40 33V75M42 54L67 75"
        fill="none"
        stroke={theme.colors.text}
        strokeWidth={10.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Circle cx={64} cy={41} r={8.5} fill={theme.colors.logoDot} />
    </Svg>
  );
}
