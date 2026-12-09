import { Platform } from 'react-native';
import { requireOptionalNativeModule } from 'expo-modules-core';

const clock =
  Platform.OS === 'android' ? requireOptionalNativeModule<{ refresh(): void }>('CycleClock') : null;

// Reset Hermes's cached local offset before reading calendar dates or planning
// notifications. This reads only the device zone, never journal data.
export function refreshDeviceClock() {
  if (Platform.OS !== 'android') return;
  if (!clock) throw new Error('The device clock could not refresh. Restart the installed app.');
  clock.refresh();
}
