import { beforeAll, describe, expect, it, vi } from 'vitest';

beforeAll(async () => {
  vi.stubGlobal('PM', {
    state: null,
    autosave() {},
    pick: (items) => items[0]
  });
  await import('../src/curriculum.js');
});

function state(flags = {}) {
  PM.state = {
    flags,
    codexSeen: [],
    codexDone: []
  };
  return PM.state;
}

describe('curriculum shape', () => {
  it('has 6 parts, 18 regions and 54 unique lessons, three per region', () => {
    expect(PM.curriculum.PARTS).toHaveLength(6);
    expect(PM.curriculum.REGIONS).toHaveLength(18);
    expect(PM.curriculum.LIST).toHaveLength(54);
    const ids = new Set(PM.curriculum.LIST.map((l) => l.id));
    expect(ids.size).toBe(54);
    PM.curriculum.REGIONS.forEach((r) => {
      expect(r.lessons).toHaveLength(3);
      r.lessons.forEach((id) => expect(PM.curriculum.byId[id]).toBeTruthy());
    });
  });

  it('opens one lesson at a time and keeps reading open', () => {
    state();
    expect(PM.curriculum.unlocked('1.1')).toBe(true);
    expect(PM.curriculum.unlocked('1.2')).toBe(false);
    PM.curriculum.markDone('1.1');
    expect(PM.curriculum.unlocked('1.2')).toBe(true);
    expect(PM.curriculum.done('1.1')).toBe(true);
    expect(PM.curriculum.regionDone('verdant')).toBe(1);
  });

  it('unlocks battle moves only as badges arrive', () => {
    state();
    expect(PM.curriculum.moveKinds()).toEqual(['mc']);
    state({ badge1: true });
    expect(PM.curriculum.moveKinds()).toEqual(['mc']);
    state({ badge1: true, badge2: true });
    expect(PM.curriculum.moveKinds()).toEqual(['mc', 'fill']);
    state({ badge1: true, badge2: true, badge3: true, badge4: true, badge5: true });
    expect(PM.curriculum.moveKinds()).toEqual(['mc', 'fill', 'code']);
  });

  it('keeps the early regions in the gentle target band and lowers it later', () => {
    state();
    expect(PM.curriculum.targetRate()).toBe(0.85);
    PM.curriculum.LIST.filter((l) => l.chapter <= 6).forEach((l) => PM.curriculum.markDone(l.id));
    expect(PM.curriculum.targetRate()).toBe(0.80);
    PM.curriculum.LIST.filter((l) => l.chapter <= 12).forEach((l) => PM.curriculum.markDone(l.id));
    expect(PM.curriculum.targetRate()).toBe(0.775);
  });

  it('drops malformed progress entries from an old save', () => {
    const st = { codexSeen: ['1.1', 7, null], codexDone: 'nope' };
    PM.curriculum.clean(st);
    expect(st.codexSeen).toEqual(['1.1']);
    expect(st.codexDone).toEqual([]);
  });
});
