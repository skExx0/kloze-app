import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { useAppActive } from './src/hooks/useAppActive';
import { useAppIcon } from './src/hooks/useAppIcon';
import { useAppLock } from './src/hooks/useAppLock';
import { AuthScreen } from './src/screens/AuthScreen';
import { HomeScreen } from './src/screens/HomeScreen';
import { LockScreen } from './src/screens/LockScreen';
import { onUserChange, setAutoRefresh } from './src/services/auth';
import { applyScreenPrivacy } from './src/services/screenPrivacy';
import { forgetDevice } from './src/services/tracking';
import { ThemeProvider, useTheme } from './src/theme/ThemeProvider';

function Root() {
  const { theme } = useTheme();
  const appActive = useAppActive();
  const lock = useAppLock(appActive);
  useAppIcon(theme.name, appActive);
  const [userId, setUserId] = useState<string | null>();

  useEffect(() => onUserChange(setUserId), []);

  useEffect(() => {
    applyScreenPrivacy().catch(() => {});
  }, []);

  useEffect(() => {
    if (userId === null) forgetDevice().catch(() => {});
  }, [userId]);

  useEffect(() => setAutoRefresh(appActive), [appActive]);

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <StatusBar style={theme.isDark ? 'light' : 'dark'} />
      {userId === null && <AuthScreen />}
      {userId && lock.enabled !== null && (
        <HomeScreen
          key={userId}
          userId={userId}
          lockEnabled={lock.enabled}
          onToggleLock={lock.toggle}
        />
      )}
      {userId && lock.enabled && lock.locked && <LockScreen onUnlock={lock.tryUnlock} />}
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
