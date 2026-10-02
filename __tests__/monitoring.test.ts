import { initMonitoring, captureException, wrapRootComponent } from '@/core/monitoring';

describe('monitoring (Expo Go safe stub)', () => {
  it('initMonitoring is a no-op', () => {
    expect(() => initMonitoring()).not.toThrow();
  });

  it('wrapRootComponent returns the same component', () => {
    const Comp = () => null;
    expect(wrapRootComponent(Comp)).toBe(Comp);
  });

  it('captureException logs in development', () => {
    const spy = jest.spyOn(console, 'error').mockImplementation(() => {});
    captureException(new Error('boom'), { extra: { a: 1 } });
    expect(spy).toHaveBeenCalled();
    spy.mockRestore();
  });
});
