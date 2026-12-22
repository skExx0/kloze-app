import * as Location from 'expo-location';

export async function getCurrentLngLat(): Promise<[number, number] | null> {
  const { granted } = await Location.getForegroundPermissionsAsync();
  if (!granted) return null;

  const position =
    (await Location.getLastKnownPositionAsync({ maxAge: 60_000 })) ??
    (await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced }));

  return [position.coords.longitude, position.coords.latitude];
}
