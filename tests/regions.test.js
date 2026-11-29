import { beforeAll, describe, expect, it, vi } from 'vitest';

beforeAll(async () => {
  vi.stubGlobal('document', { baseURI: 'http://localhost/' });
  vi.stubGlobal('PM', {
    rect() {}, text() {}, textCenter() {}, box() {}, cursor() {}, triangle() {},
    clamp: (v, a, b) => (v < a ? a : v > b ? b : v),
    noise: () => 0
  });
  await import('../src/art.js');
  await import('../src/data.js');
  await import('../src/regions.js');
});

describe('underlayer regions', () => {
  it('has nine maps, seventeen badges and a leader behind every new gym', () => {
    expect(PM.regions).toHaveLength(9);
    expect(Object.keys(PM.data.BADGES)).toHaveLength(17);
    PM.regions.forEach((id) => {
      const map = PM.data.MAPS[id];
      expect(map, id).toBeTruthy();
      const gym = (map.warps || []).find((w) => w.gym);
      expect(gym, id).toBeTruthy();
      expect(PM.data.trainers[gym.gym], id).toBeTruthy();
    });
  });

  it('gives the new leaders badge needs from eight to sixteen', () => {
    const order = ['defn', 'classia', 'magic', 'typha', 'keeperio', 'regxa', 'query', 'locksley', 'await'];
    order.forEach((id, i) => {
      expect(PM.data.trainers[id].needs).toBe(8 + i);
      expect(PM.data.BADGES[id].flag).toBe('badge' + (9 + i));
    });
  });

  it('provides the underlayer gate script', () => {
    expect(typeof PM.scripts.underlayer_gate).toBe('function');
  });
});
