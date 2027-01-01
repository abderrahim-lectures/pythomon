import { beforeAll, describe, expect, it, vi } from 'vitest';

beforeAll(async () => {
  vi.stubGlobal('window', globalThis);
  vi.stubGlobal('document', {
    getElementById: () => ({ getContext: () => ({}) })
  });
  await import('../src/core.js');
  await import('../src/data.js');
  await import('../src/battle.js');
});

// One seed fixes the damage roll so these assertions stay deterministic.
const SEED = 1;

function starter(sp) {
  return PM.makeMon(sp, 5);
}

function rexStriggle() {
  const slot = PM.data.trainers.rex1.team[0];
  return PM.makeMon(slot.sp, slot.lv);
}

function tap(sp) {
  return PM.data.movesFor(PM.data.SPECIES[sp]).find((m) => m.name === 'TAP');
}

function setBadges(n) {
  PM.curriculum = { badgeCount: () => n };
}

function hit(source, target, seed = SEED) {
  PM.rng.seed(seed);
  return PM.damage(source, target, tap(source.sp).power);
}

function maxHp(mon) {
  return PM.monStats(mon).maxHp;
}

function hitsToKo(mon, dmg) {
  return Math.ceil(maxHp(mon) / dmg);
}

function incoming(source, target, seed = SEED) {
  PM.rng.seed(seed);
  const raw = PM.damage(source, target, tap(source.sp).power);
  return Math.max(1, Math.floor(raw.dmg * PM.enemyGrace()));
}

describe('opening battle balance', () => {
  it('keeps TAP at power 9 and the later moves unchanged', () => {
    const moves = PM.data.movesFor(PM.data.SPECIES.striggle);
    expect(moves.map((m) => [m.name, m.power])).toEqual([
      ['TAP', 9],
      ['PUSH', 12],
      ['BREAK', 19]
    ]);
  });

  it('lets a neutral level 5 Striggle break Rex opening Striggle in four TAP hits', () => {
    const me = starter('striggle');
    const foe = rexStriggle();
    const d = hit(me, foe);
    expect(d.eff).toBe(1);
    expect(d.dmg).toBe(11);
    expect(hitsToKo(foe, d.dmg)).toBe(4);
  });

  it('lets a neutral level 5 Listle break Rex opening Striggle in four TAP hits', () => {
    const me = starter('listle');
    const foe = rexStriggle();
    const d = hit(me, foe);
    expect(d.eff).toBe(1);
    expect(d.dmg).toBe(11);
    expect(hitsToKo(foe, d.dmg)).toBe(4);
  });

  it('keeps a resisted level 5 Zeroling TAP relevant against Rex', () => {
    const me = starter('zeroling');
    const foe = rexStriggle();
    const d = hit(me, foe);
    expect(d.eff).toBe(0.5);
    expect(d.dmg).toBe(6);
    expect(hitsToKo(foe, d.dmg)).toBe(7);
  });

  it('cuts incoming opening TAP damage before badge 2 and keeps starters standing', () => {
    setBadges(0);
    const enemy = rexStriggle();
    const expected = [
      ['striggle', 7, 6],
      ['listle', 6, 7],
      ['zeroling', 15, 3]
    ];
    for (const [sp, dmg, turns] of expected) {
      const me = starter(sp);
      const dealt = incoming(enemy, me);
      expect(dealt, sp).toBe(dmg);
      expect(hitsToKo(me, dealt), sp).toBe(turns);
      expect(turns, sp).toBeGreaterThanOrEqual(3);
    }
  });

  it('applies the new grace only before badge 2', () => {
    const grace = [];
    for (const n of [0, 1, 2, 4, 5, 8]) {
      setBadges(n);
      grace.push(PM.enemyGrace());
    }
    expect(grace).toEqual([0.55, 0.55, 0.85, 0.85, 1, 1]);
  });
});
