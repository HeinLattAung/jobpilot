import { TtlCache } from './ttl-cache';

describe('TtlCache', () => {
  it('loads once per key until the time is over', async () => {
    jest.useFakeTimers();
    const cache = new TtlCache<number>(1000, 10);
    let loads = 0;
    const load = async () => ++loads;
    expect(await Promise.all([cache.get('a', load), cache.get('a', load)])).toEqual([1, 1]);
    jest.advanceTimersByTime(1001);
    expect(await cache.get('a', load)).toBe(2);
    jest.useRealTimers();
  });

  it('forgets failures and the oldest entries', async () => {
    const cache = new TtlCache<number>(1000, 1);
    await expect(cache.get('a', () => Promise.reject(new Error('down')))).rejects.toThrow('down');
    expect(await cache.get('a', async () => 1)).toBe(1);
    await cache.get('b', async () => 2);
    expect(await cache.get('a', async () => 3)).toBe(3);
  });
});
