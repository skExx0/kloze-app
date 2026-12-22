import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { useAppActive } from './src/hooks/useAppActive';
import { AuthScreen } from './src/screens/AuthScreen';
import { HomeScreen } from './src/screens/HomeScreen';
import { onUserChange, setAutoRefresh } from './src/services/auth';
import { ThemeProvider, useTheme } from './src/theme/ThemeProvider';

function Root() {
  const { theme } = useTheme();
  const appActive = useAppActive();
  const [userId, setUserId] = useState<string | null>();

  useEffect(() => onUserChange(setUserId), []);

  useEffect(() => setAutoRefresh(appActive), [appActive]);

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.card }}>
      <StatusBar style={theme.name === 'dark' ? 'light' : 'dark'} />
      {userId === null && <AuthScreen />}
      {userId && <HomeScreen key={userId} userId={userId} />}
    </View>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <Root />
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
