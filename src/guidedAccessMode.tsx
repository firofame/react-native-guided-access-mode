import type {
  GuidedAccessEventType,
  GuidedAccessStatusListener,
  GuidedAccessSubscription,
} from './types';

// Guided Access is an iOS accessibility feature and has no equivalent on the
// web, so this fallback reports a disabled state and never emits events.

/**
 * Resolves whether Guided Access is currently active. Always `false` on web.
 */
export function isGuidedAccessEnabledAsync(): Promise<boolean> {
  return Promise.resolve(false);
}

/**
 * Subscribes to Guided Access status changes. Never invoked on web.
 */
export function onGuidedAccessStatusChange(
  _listener: GuidedAccessStatusListener
): GuidedAccessSubscription {
  return {
    remove() {
      // No-op: no events are emitted on this platform.
    },
  };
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
