import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Battery from 'expo-battery';
import * as IntentLauncher from 'expo-intent-launcher';
import * as Location from 'expo-location';
import { Linking, Platform } from 'react-native';

import app from '../../app.json';

const ONBOARDING_KEY = 'permissions-onboarding-done';

export interface PermissionStatus {
  foreground: boolean;
  background: boolean;
  batteryUnrestricted: boolean;
}

export async function getPermissionStatus(): Promise<PermissionStatus> {
  const [foreground, background, optimized] = await Promise.all([
    Location.getForegroundPermissionsAsync(),
    Location.getBackgroundPermissionsAsync(),
    Platform.OS === 'android' ? Battery.isBatteryOptimizationEnabledAsync() : false,
  ]);
  return {
    foreground: foreground.granted,
    background: background.granted,
    batteryUnrestricted: !optimized,
  };
}

export async function requestForegroundLocation() {
  const { granted, canAskAgain } = await Location.requestForegroundPermissionsAsync();
  if (!granted && !canAskAgain) await Linking.openSettings();
}

export async function requestBackgroundLocation() {
  const { granted, canAskAgain } = await Location.requestBackgroundPermissionsAsync();
  if (!granted && !canAskAgain) await Linking.openSettings();
}

export async function requestIgnoreBatteryOptimizations() {
  await IntentLauncher.startActivityAsync(
    IntentLauncher.ActivityAction.REQUEST_IGNORE_BATTERY_OPTIMIZATIONS,
    { data: `package:${app.expo.android.package}` },
  );
}

export async function isOnboardingDone() {
  return (await AsyncStorage.getItem(ONBOARDING_KEY)) === 'true';
}

export async function setOnboardingDone() {
  await AsyncStorage.setItem(ONBOARDING_KEY, 'true');
}
