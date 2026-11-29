import { beforeAll, describe, expect, it, vi } from 'vitest';

beforeAll(async () => {
  vi.stubGlobal('window', globalThis);
  vi.stubGlobal('document', {
    getElementById: () => ({ getContext: () => ({}) })
  });
  await import('../src/core.js');
});

describe('seeded randomness', () => {
  it('repeats the same stream for the same seed', () => {
    PM.rng.seed(12345);
    const first = [PM.rng.next(), PM.rng.next(), PM.rng.next()];
    PM.rng.seed(12345);
    const second = [PM.rng.next(), PM.rng.next(), PM.rng.next()];
    expect(second).toEqual(first);
  });

  it('diverges for a different seed', () => {
    PM.rng.seed(1);
    const first = PM.rng.next();
    PM.rng.seed(2);
    expect(PM.rng.next()).not.toBe(first);
  });

  it('keeps int, pick and chance inside their contracts', () => {
    PM.rng.seed(99);
    for (let i = 0; i < 200; i++) {
      const n = PM.rng.int(7);
      expect(Number.isInteger(n)).toBe(true);
      expect(n).toBeGreaterThanOrEqual(0);
      expect(n).toBeLessThan(7);
      expect(['a', 'b', 'c']).toContain(PM.rng.pick(['a', 'b', 'c']));
    }
    expect(PM.rng.chance(0)).toBe(false);
    expect(PM.rng.chance(1)).toBe(true);
  });

  it('gives a fork its own reproducible stream', () => {
    PM.rng.seed(7);
    const parentFirst = PM.rng.next();
    const a = PM.rng.fork('battle');
    const childFirst = a.next();
    PM.rng.seed(7);
    expect(PM.rng.next()).toBe(parentFirst);
    const b = PM.rng.fork('battle');
    expect(b.next()).toBe(childFirst);
  });

  it('routes PM.rand, PM.pick and PM.chance through the seeded stream', () => {
    PM.rng.seed(2026);
    const first = [PM.rand(10), PM.pick(['a', 'b', 'c']), PM.chance(0.5)];
    PM.rng.seed(2026);
    const second = [PM.rand(10), PM.pick(['a', 'b', 'c']), PM.chance(0.5)];
    expect(second).toEqual(first);
  });
});
