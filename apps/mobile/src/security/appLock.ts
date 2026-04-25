import * as LocalAuthentication from 'expo-local-authentication';
import { AppState, AppStateStatus } from 'react-native';

let backgroundedAt: number | null = null;
let isLocked = false;
const LOCK_AFTER_MS = 30_000; // 30 seconds
const listeners: Array<(locked: boolean) => void> = [];

export function onLockChange(cb: (locked: boolean) => void) {
  listeners.push(cb);
  return () => {
    const idx = listeners.indexOf(cb);
    if (idx >= 0) listeners.splice(idx, 1);
  };
}

function notifyListeners(locked: boolean) {
  isLocked = locked;
  listeners.forEach(cb => cb(locked));
}

AppState.addEventListener('change', (state: AppStateStatus) => {
  if (state === 'background' || state === 'inactive') {
    backgroundedAt = Date.now();
  } else if (state === 'active') {
    if (backgroundedAt && Date.now() - backgroundedAt >= LOCK_AFTER_MS) {
      notifyListeners(true);
    }
    backgroundedAt = null;
  }
});

export async function unlockWithBiometrics(): Promise<boolean> {
  const hasHardware = await LocalAuthentication.hasHardwareAsync();
  const isEnrolled = await LocalAuthentication.isEnrolledAsync();

  if (!hasHardware || !isEnrolled) {
    notifyListeners(false);
    return true;
  }

  const result = await LocalAuthentication.authenticateAsync({
    promptMessage: 'Unlock Lucifer',
    fallbackLabel: 'Use passcode',
    disableDeviceFallback: false,
    cancelLabel: 'Cancel',
  });

  if (result.success) {
    notifyListeners(false);
  }

  return result.success;
}

export function getLockState() {
  return isLocked;
}
