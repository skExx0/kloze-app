import { StyleSheet, TextInput, type TextInputProps } from 'react-native';

import { useTheme } from '../theme/ThemeProvider';

export function Field(props: TextInputProps) {
  const { theme } = useTheme();

  return (
    <TextInput
      placeholderTextColor={theme.colors.textMuted}
      accessibilityLabel={props.placeholder}
      style={[
        styles.field,
        {
          backgroundColor: theme.colors.card,
          borderColor: theme.colors.border,
          color: theme.colors.text,
        },
      ]}
      {...props}
    />
  );
}

const styles = StyleSheet.create({
  field: { borderRadius: 12, borderWidth: 1, paddingHorizontal: 14, paddingVertical: 12, fontSize: 16 },
});
