import * as Location from 'expo-location';

export async function watchHeading(onHeading: (degrees: number) => void) {
  const subscription = await Location.watchHeadingAsync(({ trueHeading, magHeading }) =>
    onHeading(trueHeading >= 0 ? trueHeading : magHeading),
  );
  return () => subscription.remove();
}
