import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { Pressable, StyleSheet, View, type TextInputProps } from 'react-native';

import { useTheme } from '../theme/ThemeProvider';
import { Field } from './Field';

export function PasswordField(props: TextInputProps) {
  const { theme } = useTheme();
  const [visible, setVisible] = useState(false);

  return (
    <View>
      <Field autoCapitalize="none" autoCorrect={false} secureTextEntry={!visible} {...props} />
      <Pressable
        style={styles.toggle}
        onPress={() => setVisible(!visible)}
        accessibilityRole="button"
        accessibilityLabel={visible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
      >
        <Ionicons name={visible ? 'eye-off' : 'eye'} size={22} color={theme.colors.textMuted} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  toggle: {
    position: 'absolute',
    right: 0,
    top: 0,
    bottom: 0,
    width: 54,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
