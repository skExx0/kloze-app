import Ionicons from '@expo/vector-icons/Ionicons';
import { StyleSheet, View } from 'react-native';

import { checkPassword } from '../services/passwordRules';
import { useTheme } from '../theme/ThemeProvider';
import { Text } from './Text';

export function PasswordChecklist({ password, email }: { password: string; email: string }) {
  const { theme } = useTheme();

  return (
    <View style={styles.list}>
      {checkPassword(password, email).map(({ label, met }) => {
        const color = met ? theme.colors.text : theme.colors.textMuted;
        return (
          <View key={label} style={styles.rule} accessible accessibilityState={{ checked: met }}>
            <Ionicons name={met ? 'checkmark-circle' : 'ellipse-outline'} size={18} color={color} />
            <Text style={{ color, flexShrink: 1 }}>{label}</Text>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: 6, paddingHorizontal: 6 },
  rule: { flexDirection: 'row', alignItems: 'center', gap: 8 },
});
