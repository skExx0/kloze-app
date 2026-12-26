import { useState } from 'react';
import { KeyboardAvoidingView, ScrollView, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '../components/Button';
import { Field } from '../components/Field';
import { Logo } from '../components/Logo';
import { PasswordChecklist } from '../components/PasswordChecklist';
import { PasswordField } from '../components/PasswordField';
import { Text } from '../components/Text';
import { useAction } from '../hooks/useAction';
import { signIn, signUp } from '../services/auth';
import { showDialog } from '../services/dialogs';
import { isStrongPassword } from '../services/passwordRules';
import { useTheme } from '../theme/ThemeProvider';

export function AuthScreen() {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const { busy, run } = useAction();
  const [registering, setRegistering] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const submit = () =>
    run(async () => {
      if (!registering) return signIn(email, password);
      const { needsConfirmation } = await signUp(email, password);
      if (needsConfirmation) {
        showDialog('Revisa tu correo', 'Confirma tu cuenta con el enlace y después entra.');
        setRegistering(false);
      }
    });

  const valid =
    email.includes('@') && (registering ? isStrongPassword(password, email) : password.length > 0);

  return (
    <KeyboardAvoidingView
      behavior="padding"
      style={[styles.root, { backgroundColor: theme.colors.background }]}
    >
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[
          styles.content,
          { paddingTop: insets.top + 24, paddingBottom: insets.bottom + 24 },
        ]}
      >
        <Logo size={96} />
        <Text style={styles.title}>Kloze</Text>
        <Text style={[styles.text, { color: theme.colors.textMuted }]}>
          Tu ubicación, solo con tu círculo.
        </Text>
        <Field
          placeholder="Correo"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          autoComplete="email"
          keyboardType="email-address"
        />
        <PasswordField
          placeholder="Contraseña"
          value={password}
          onChangeText={setPassword}
          autoComplete={registering ? 'new-password' : 'current-password'}
        />
        {registering && <PasswordChecklist password={password} email={email} />}
        <Button
          label={registering ? 'Crear cuenta' : 'Entrar'}
          disabled={busy || !valid}
          onPress={submit}
        />
        <Button
          label={registering ? 'Ya tengo cuenta' : 'Crear una cuenta'}
          variant="secondary"
          disabled={busy}
          onPress={() => setRegistering(!registering)}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { flexGrow: 1, justifyContent: 'center', paddingHorizontal: 20, gap: 14 },
  title: { fontSize: 56, fontWeight: '800', letterSpacing: -1.5 },
  text: { fontSize: 18, marginBottom: 10 },
});
