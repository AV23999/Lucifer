import { useState, useEffect } from 'react';
import * as LocalAuthentication from 'expo-local-authentication';
import { onLockChange, unlockWithBiometrics, getLockState } from '../security/appLock';

export function useBiometrics() {
  const [isLocked, setIsLocked] = useState(getLockState());
  const [isBiometricsAvailable, setIsBiometricsAvailable] = useState(false);

  useEffect(() => {
    LocalAuthentication.hasHardwareAsync().then(has => {
      LocalAuthentication.isEnrolledAsync().then(enrolled => {
        setIsBiometricsAvailable(has && enrolled);
      });
    });

    const unsub = onLockChange(setIsLocked);
    return unsub;
  }, []);

  return {
    isLocked,
    isBiometricsAvailable,
    unlock: unlockWithBiometrics,
  };
}
