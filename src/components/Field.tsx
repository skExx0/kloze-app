import { StyleSheet, TextInput, type TextInputProps } from 'react-native';

import { useTheme } from '../theme/ThemeProvider';
import { FONT_FAMILY } from '../theme/themes';

export function Field(props: TextInputProps) {
  const { theme } = useTheme();

  return (
    <TextInput
      placeholderTextColor={theme.colors.textMuted}
      accessibilityLabel={props.placeholder}
      style={[
        styles.field,
        {
          backgroundColor: theme.colors.field,
          borderColor: theme.colors.border,
          color: theme.colors.text,
        },
      ]}
      {...props}
    />
  );
}

const styles = StyleSheet.create({
  field: {
    fontFamily: FONT_FAMILY,
    borderRadius: 18,
    borderWidth: 1,
    paddingHorizontal: 18,
    paddingVertical: 13,
    fontSize: 16,
  },
});
