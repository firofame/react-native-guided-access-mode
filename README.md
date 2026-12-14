# react-native-guided-access-mode

Access the [Guided Access](https://support.apple.com/en-us/HT202612) status from JavaScript.

Guided Access is an iOS accessibility feature that keeps the app in a single, restricted mode. On Android, this package reports whether **App Pinning** (lock task mode) is active — the closest equivalent of Guided Access.

## Platform support

| Platform | Status source | Change events |
| --- | --- | --- |
| iOS | [Guided Access](https://developer.apple.com/documentation/uikit/uiaccessibility/isguidedaccessenabled) | Yes |
| Android | [App Pinning / lock task mode](https://developer.android.com/reference/android/app/ActivityManager#getLockTaskModeState()) | No (re-read on foreground by `useGuidedAccess`) |
| Web | — (always `false`) | No |

## Installation

```sh
yarn add react-native-guided-access-mode
npx pod-install
```

Requires React Native **0.76 or newer** with the **New Architecture** (the default since 0.76). The module is a TurboModule; the legacy bridge is not supported.

**Expo:** works in a [development build](https://docs.expo.dev/develop/development-builds/introduction/) (`npx expo prebuild` / `npx expo run:ios`), not in Expo Go.

## Usage

### Hook

```tsx
import { Text } from 'react-native';
import { useGuidedAccess } from 'react-native-guided-access-mode';

export function GuidedAccessBadge() {
  const enabled = useGuidedAccess(); // boolean | null (null while loading)

  if (enabled === null) return null;
  return <Text>{`Guided Access is ${enabled ? 'on' : 'off'}`}</Text>;
}
```

### Functions

```tsx
import {
  isGuidedAccessEnabledAsync,
  onGuidedAccessStatusChange,
} from 'react-native-guided-access-mode';

const enabled = await isGuidedAccessEnabledAsync();

const subscription = onGuidedAccessStatusChange(({ enabled }) => {
  console.log('Guided Access changed:', enabled);
});

// Later:
subscription.remove();
```

## API

### `useGuidedAccess(): boolean | null`

React hook that returns the current status, or `null` until the first read completes. It:

- subscribes to change events (iOS),
- re-reads the status whenever the app returns to the foreground (useful on Android, which has no change events),
- ignores out-of-date reads, so a slow initial query never overwrites a newer event.

If the read fails, the last known value is kept. Use `isGuidedAccessEnabledAsync` if you need the error.

### `isGuidedAccessEnabledAsync(): Promise<boolean>`

Resolves whether Guided Access is currently enabled.

- **iOS**: reflects `UIAccessibilityIsGuidedAccessEnabled()`.
- **Android**: `true` when lock task mode is pinned or locked.
- **Web**: always resolves to `false`.

Rejects (it never throws synchronously) if the native module is not linked, so `.catch()` handles every failure.

### `onGuidedAccessStatusChange(listener): GuidedAccessSubscription`

Subscribes `listener` to status changes. The listener receives a `GuidedAccessStatus` (`{ enabled: boolean }`). Call `subscription.remove()` to unsubscribe.

**iOS only.** Android provides no public way to observe pinning changes, and web never emits events, so the listener is not invoked on those platforms.

### Types

```ts
import type {
  GuidedAccessStatus, // { enabled: boolean }
  GuidedAccessStatusListener, // (status: GuidedAccessStatus) => void
  GuidedAccessSubscription, // { remove(): void }
} from 'react-native-guided-access-mode';
```

### `guidedAccessEventEmitter` (deprecated)

Compatibility shim for the v0.1.x API:

```js
const subscription = guidedAccessEventEmitter.addListener(
  'guidedAccessStatusDidChange',
  (event) => {
    setEnabled(event.enabled);
  }
);

subscription.remove();
```

Prefer `onGuidedAccessStatusChange` or `useGuidedAccess` in new code.

## Testing your app

Mock the module in Jest:

```js
jest.mock('react-native-guided-access-mode', () => ({
  isGuidedAccessEnabledAsync: jest.fn(() => Promise.resolve(false)),
  onGuidedAccessStatusChange: jest.fn(() => ({ remove: jest.fn() })),
  useGuidedAccess: jest.fn(() => false),
}));
```

## Troubleshooting

- **"The package 'react-native-guided-access-mode' doesn't seem to be linked"**: rebuild the native app after installing (`npx pod-install` on iOS), make sure the New Architecture is enabled, and don't use Expo Go.
- **Testing Guided Access on iOS**: enable it in *Settings → Accessibility → Guided Access*, open your app and triple-click the side/home button. A real device is the most reliable way to test.

## Contributing

- [Development workflow](CONTRIBUTING.md#development-workflow)
- [Sending a pull request](CONTRIBUTING.md#sending-a-pull-request)
- [Code of conduct](CODE_OF_CONDUCT.md)

## License

MIT
