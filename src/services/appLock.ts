import AsyncStorage from '@react-native-async-storage/async-storage';
import * as LocalAuthentication from 'expo-local-authentication';

const STORAGE_KEY = 'app-lock';

export async function isLockEnabled() {
  return (await AsyncStorage.getItem(STORAGE_KEY)) === 'true';
}

async function deviceHasLock() {
  const level = await LocalAuthentication.getEnrolledLevelAsync();
  return level !== LocalAuthentication.SecurityLevel.NONE;
}

export async function unlock() {
  if (!(await deviceHasLock())) return true;
  const { success } = await LocalAuthentication.authenticateAsync({
    promptMessage: 'Desbloquea Kloze',
    cancelLabel: 'Cancelar',
  });
  return success;
}

export async function setLockEnabled(enabled: boolean) {
  if (enabled && !(await deviceHasLock())) throw new Error('lock_unavailable');
  if (!(await unlock())) return !enabled;
  await AsyncStorage.setItem(STORAGE_KEY, String(enabled));
  return enabled;
}
