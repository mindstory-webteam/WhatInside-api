import { useFocusEffect } from 'expo-router';
import { setStatusBarStyle } from 'expo-status-bar';
import { useCallback } from 'react';

/** Light status-bar icons while a screen with a green hero is focused. */
export function useLightStatusBar(active = true) {
  useFocusEffect(useCallback(() => {
    if (!active) return undefined;
    setStatusBarStyle('light');
    return () => setStatusBarStyle('dark');
  }, [active]));
}
