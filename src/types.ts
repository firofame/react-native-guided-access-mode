import type { GuidedAccessStatus } from './NativeGuidedAccessMode';

export type { GuidedAccessStatus };

/**
 * Callback invoked whenever the Guided Access status changes.
 */
export type GuidedAccessStatusListener = (status: GuidedAccessStatus) => void;

/**
 * Handle returned when subscribing to status changes. Call `remove()` to
 * unsubscribe.
 */
export interface GuidedAccessSubscription {
  remove(): void;
}

/**
 * Event name accepted by the deprecated `guidedAccessEventEmitter` shim.
 */
export type GuidedAccessEventType = 'guidedAccessStatusDidChange';
