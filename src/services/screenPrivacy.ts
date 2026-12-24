import AsyncStorage from '@react-native-async-storage/async-storage';
import * as ScreenCapture from 'expo-screen-capture';

const STORAGE_KEY = 'hide-screen';

export async function isScreenHidden() {
  return (await AsyncStorage.getItem(STORAGE_KEY)) === 'true';
}

export async function applyScreenPrivacy() {
  if (await isScreenHidden()) await ScreenCapture.preventScreenCaptureAsync();
  else await ScreenCapture.allowScreenCaptureAsync();
}

export async function setScreenHidden(hidden: boolean) {
  await AsyncStorage.setItem(STORAGE_KEY, String(hidden));
  await applyScreenPrivacy();
}
