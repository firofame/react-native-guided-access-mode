import { describe, expect, it, jest } from '@jest/globals';

// Simulate an app where the native module is not linked (e.g. Expo Go) by
// making TurboModuleRegistry.get return null.
jest.mock('react-native', () => ({
  __esModule: true,
  TurboModuleRegistry: {
    get: jest.fn(() => null),
  },
}));

const LINKING_ERROR =
  "The package 'react-native-guided-access-mode' doesn't seem to be linked";

describe('NativeGuidedAccessMode', () => {
  it('does not throw on import when the native module is missing', () => {
    expect(() => require('../NativeGuidedAccessMode')).not.toThrow();
  });

  it('throws a helpful error on first use when the native module is missing', () => {
    const GuidedAccessMode = require('../NativeGuidedAccessMode').default;

    expect(() => GuidedAccessMode.isGuidedAccessEnabled()).toThrow(
      LINKING_ERROR
    );
  });

  it('makes isGuidedAccessEnabledAsync reject instead of throwing', async () => {
    const { isGuidedAccessEnabledAsync } = require('../guidedAccessMode');

    let promise: Promise<boolean> | undefined;
    expect(() => {
      promise = isGuidedAccessEnabledAsync();
    }).not.toThrow();
    await expect(promise).rejects.toThrow(LINKING_ERROR);
  });
});

describe('NativeGuidedAccessMode with a linked module', () => {
  it('forwards calls to the TurboModule with the correct `this`', async () => {
    jest.resetModules();
    const nativeModule = {
      value: true,
      isGuidedAccessEnabled(this: { value: boolean }) {
        return Promise.resolve(this.value);
      },
    };
    const { TurboModuleRegistry } = require('react-native');
    (TurboModuleRegistry.get as jest.Mock).mockReturnValue(nativeModule);

    const GuidedAccessMode = require('../NativeGuidedAccessMode').default;

    await expect(GuidedAccessMode.isGuidedAccessEnabled()).resolves.toBe(true);
    expect(TurboModuleRegistry.get).toHaveBeenCalledWith('GuidedAccessMode');
  });
});
