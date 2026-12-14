import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

import {
  isGuidedAccessEnabledAsync,
  onGuidedAccessStatusChange,
} from './guidedAccessMode';

/**
 * React hook returning whether Guided Access (iOS) / App Pinning (Android)
 * is active.
 *
 * Returns `null` until the initial status is known. The value updates from
 * native events (iOS) and is re-read whenever the app returns to the
 * foreground, which keeps Android (where no change events exist) reasonably
 * fresh.
 */
export function useGuidedAccess(): boolean | null {
  const [enabled, setEnabled] = useState<boolean | null>(null);

  useEffect(() => {
    let mounted = true;
    // Incremented on every request and event so that a slow query can never
    // overwrite a newer value.
    let generation = 0;

    const refresh = () => {
      const request = ++generation;
      isGuidedAccessEnabledAsync().then(
        (value) => {
          if (mounted && request === generation) {
            setEnabled(value);
          }
        },
        () => {
          // Keep the last known value; callers that need the error should use
          // isGuidedAccessEnabledAsync directly.
        }
      );
    };

    // Subscribing throws synchronously when the native module is missing
    // (e.g. before a rebuild); degrade like a failed read instead of crashing.
    let statusSubscription: { remove(): void } | null = null;
    try {
      statusSubscription = onGuidedAccessStatusChange((status) => {
        generation++;
        if (mounted) {
          setEnabled(status.enabled);
        }
      });
    } catch {
      statusSubscription = null;
    }

    const appStateSubscription = AppState.addEventListener(
      'change',
      (state) => {
        if (state === 'active') {
          refresh();
        }
      }
    );

    refresh();

    return () => {
      mounted = false;
      statusSubscription?.remove();
      appStateSubscription.remove();
    };
  }, []);

  return enabled;
}
