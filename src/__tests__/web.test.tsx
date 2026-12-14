import { describe, expect, it, jest } from '@jest/globals';

// Jest resolves `./guidedAccessMode` to the `.native` file, so load the web
// implementation explicitly.
const web =
  require('../guidedAccessMode.tsx') as typeof import('../guidedAccessMode');

describe('web fallback', () => {
  it('reports Guided Access as disabled', async () => {
    await expect(web.isGuidedAccessEnabledAsync()).resolves.toBe(false);
  });

  it('returns a removable subscription and never calls the listener', () => {
    const listener = jest.fn();

    const subscription = web.onGuidedAccessStatusChange(listener);

    expect(() => subscription.remove()).not.toThrow();
    expect(listener).not.toHaveBeenCalled();
  });

  it('keeps the deprecated emitter shim', () => {
    const subscription = web.guidedAccessEventEmitter.addListener(
      'guidedAccessStatusDidChange',
      jest.fn()
    );
    expect(typeof subscription.remove).toBe('function');

    expect(() =>
      web.guidedAccessEventEmitter.addListener(
        'nope' as 'guidedAccessStatusDidChange',
        jest.fn()
      )
    ).toThrow('Unsupported event: nope');
  });
});
