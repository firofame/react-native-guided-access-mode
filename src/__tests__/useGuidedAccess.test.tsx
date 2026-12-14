import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, renderHook } from '@testing-library/react-native';
import { AppState, type AppStateStatus } from 'react-native';

import type { GuidedAccessStatusListener } from '../types';

jest.mock('../NativeGuidedAccessMode', () => ({
  __esModule: true,
  default: {
    isGuidedAccessEnabled: jest.fn(),
    onGuidedAccessStatusChange: jest.fn(),
  },
}));

import { useGuidedAccess } from '../index';

const nativeModule = (
  jest.requireMock('../NativeGuidedAccessMode') as {
    default: {
      isGuidedAccessEnabled: jest.Mock<() => Promise<boolean>>;
      onGuidedAccessStatusChange: jest.Mock<
        (listener: GuidedAccessStatusListener) => { remove(): void }
      >;
    };
  }
).default;

function deferred<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((r) => {
    resolve = r;
  });
  return { promise, resolve };
}

let statusListener: GuidedAccessStatusListener | undefined;
let appStateListener: ((state: AppStateStatus) => void) | undefined;
const removeStatus = jest.fn();
const removeAppState = jest.fn();

beforeEach(() => {
  jest.clearAllMocks();
  statusListener = undefined;
  appStateListener = undefined;
  nativeModule.onGuidedAccessStatusChange.mockImplementation((listener) => {
    statusListener = listener;
    return { remove: removeStatus };
  });
  jest
    .spyOn(AppState, 'addEventListener')
    .mockImplementation((_type, listener) => {
      appStateListener = listener as (state: AppStateStatus) => void;
      return { remove: removeAppState } as never;
    });
});

describe('useGuidedAccess', () => {
  it('starts as null and resolves to the native value', async () => {
    nativeModule.isGuidedAccessEnabled.mockResolvedValue(true);

    const { result } = await renderHook(() => useGuidedAccess());

    expect(result.current).toBe(true);
    expect(nativeModule.isGuidedAccessEnabled).toHaveBeenCalledTimes(1);
  });

  it('updates when a status change event is emitted', async () => {
    nativeModule.isGuidedAccessEnabled.mockResolvedValue(false);
    const { result } = await renderHook(() => useGuidedAccess());
    expect(result.current).toBe(false);

    await act(async () => statusListener?.({ enabled: true }));

    expect(result.current).toBe(true);
  });

  it('ignores a stale initial query that resolves after an event', async () => {
    const initial = deferred<boolean>();
    nativeModule.isGuidedAccessEnabled.mockReturnValue(initial.promise);
    const { result } = await renderHook(() => useGuidedAccess());
    expect(result.current).toBeNull();

    await act(async () => statusListener?.({ enabled: true }));
    await act(async () => initial.resolve(false));

    expect(result.current).toBe(true);
  });

  it('re-reads the status when the app returns to the foreground', async () => {
    nativeModule.isGuidedAccessEnabled.mockResolvedValueOnce(false);
    const { result } = await renderHook(() => useGuidedAccess());
    expect(result.current).toBe(false);

    nativeModule.isGuidedAccessEnabled.mockResolvedValueOnce(true);
    await act(async () => appStateListener?.('background'));
    expect(nativeModule.isGuidedAccessEnabled).toHaveBeenCalledTimes(1);

    await act(async () => appStateListener?.('active'));
    expect(nativeModule.isGuidedAccessEnabled).toHaveBeenCalledTimes(2);
    expect(result.current).toBe(true);
  });

  it('keeps the last value when the query fails', async () => {
    nativeModule.isGuidedAccessEnabled.mockRejectedValue(new Error('boom'));

    const { result } = await renderHook(() => useGuidedAccess());

    expect(result.current).toBeNull();
  });

  it('stays null when subscribing throws (native module missing)', async () => {
    nativeModule.onGuidedAccessStatusChange.mockImplementation(() => {
      throw new Error('not linked');
    });
    nativeModule.isGuidedAccessEnabled.mockRejectedValue(new Error('boom'));

    const { result, unmount } = await renderHook(() => useGuidedAccess());

    expect(result.current).toBeNull();
    await act(async () => unmount());
    expect(removeAppState).toHaveBeenCalledTimes(1);
  });

  it('removes all subscriptions on unmount', async () => {
    nativeModule.isGuidedAccessEnabled.mockResolvedValue(false);
    const { unmount } = await renderHook(() => useGuidedAccess());

    await act(async () => unmount());

    expect(removeStatus).toHaveBeenCalledTimes(1);
    expect(removeAppState).toHaveBeenCalledTimes(1);
  });
});
