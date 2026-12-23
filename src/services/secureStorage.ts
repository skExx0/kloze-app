import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';

const CHUNK_SIZE = 1000;

const countKey = (key: string) => `${key}.count`;
const chunkKey = (key: string, index: number) => `${key}.${index}`;

async function chunkCount(key: string) {
  return Number((await SecureStore.getItemAsync(countKey(key))) ?? 0);
}

async function removeItem(key: string) {
  const count = await chunkCount(key).catch(() => 0);
  await SecureStore.deleteItemAsync(countKey(key));
  for (let index = 0; index < count; index++) {
    await SecureStore.deleteItemAsync(chunkKey(key, index));
  }
}

async function setItem(key: string, value: string) {
  await removeItem(key);
  const count = Math.ceil(value.length / CHUNK_SIZE);
  for (let index = 0; index < count; index++) {
    const start = index * CHUNK_SIZE;
    await SecureStore.setItemAsync(chunkKey(key, index), value.slice(start, start + CHUNK_SIZE));
  }
  await SecureStore.setItemAsync(countKey(key), String(count));
}

async function moveFromPlainStorage(key: string) {
  const value = await AsyncStorage.getItem(key);
  if (value === null) return null;
  await setItem(key, value);
  await AsyncStorage.removeItem(key);
  return value;
}

async function getItem(key: string) {
  const count = await chunkCount(key).catch(() => 0);
  if (count === 0) return moveFromPlainStorage(key);

  const chunks = await Promise.all(
    Array.from({ length: count }, (_, index) => SecureStore.getItemAsync(chunkKey(key, index))),
  ).catch(() => [null]);
  return chunks.includes(null) ? null : chunks.join('');
}

export const secureStorage = { getItem, setItem, removeItem };
