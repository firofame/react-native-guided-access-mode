import GuidedAccessMode from './NativeGuidedAccessMode';
import type {
  GuidedAccessEventType,
  GuidedAccessStatusListener,
  GuidedAccessSubscription,
} from './types';

/**
 * Resolves whether Guided Access (iOS) or App Pinning / lock task mode
 * (Android) is currently active.
 *
 * Rejects (rather than throwing synchronously) if the native module is not
 * linked, so `.catch()` handles every failure.
 */
export function isGuidedAccessEnabledAsync(): Promise<boolean> {
  try {
    return GuidedAccessMode.isGuidedAccessEnabled();
  } catch (error) {
    return Promise.reject(error);
  }
}

/**
 * Subscribes to Guided Access status changes.
 *
 * Events are only emitted on iOS; on Android the listener is never invoked.
 */
export function onGuidedAccessStatusChange(
  listener: GuidedAccessStatusListener
): GuidedAccessSubscription {
  return GuidedAccessMode.onGuidedAccessStatusChange(listener);
}

/**
 * Compatibility shim for the v0.1.x API.
 *
 * @deprecated Use {@link onGuidedAccessStatusChange} instead.
 */
export const guidedAccessEventEmitter = {
  addListener(
    eventType: GuidedAccessEventType,
    listener: GuidedAccessStatusListener
  ): GuidedAccessSubscription {
    if (eventType !== 'guidedAccessStatusDidChange') {
      throw new Error(`Unsupported event: ${eventType}`);
    }
    return onGuidedAccessStatusChange(listener);
  },
};
