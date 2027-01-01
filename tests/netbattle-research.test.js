import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('trystero', () => ({
  joinRoom(config, name) { return globalThis.__joinRoom(config, name); }
}));

let events;

beforeEach(() => {
  vi.resetModules();
  events = [];
  vi.stubGlobal('PM', {
    makeMon(sp, lv) { return { sp, lv, hp: 20, maxHp: 20 }; },
    data: {
      SPECIES: Object.fromEntries(['intiger', 'striggle', 'booleon', 'listrix', 'dictling', 'bitty'].map((sp) => [sp, { type: 'int' }])),
      movesFor() { return [{ name: 'TAP', kind: 'mc', power: 9 }]; }
    },
    challenges: { get() { return { id: 'q-net', topic: 'int', tier: 'apprentice', kind: 'mc' }; } },
    ui: { choose: async () => 0 },
    pc: { open: async () => true },
    damage() { return { dmg: 999, eff: 1 }; },
    say: async () => {},
    returnToTitle() {},
    research: { record(category, verb, data) { events.push({ category, verb, data }); } }
  });
});

afterEach(() => {
  if (PM.netbattle) PM.netbattle.close();
  delete globalThis.__joinRoom;
});

function fakeRoom(side) {
  const state = {
    turn: side, over: false, winner: null, seq: 0,
    p1: { party: [PM.makeMon('intiger', 10)], active: 0 },
    p2: { party: [PM.makeMon('listrix', 10)], active: 0 }
  };
  return {
    getSelf: async () => ({ userId: 'anonymous' }),
    onError() {}, onUserJoin() {}, onUserLeave() {},
    getPeers() { return { peer: {} }; },
    makeState() {
      return {
        onChange() {},
        async set(next) {
          if (next.seq > 0) { next.over = true; next.winner = side; }
        },
        get() { return state; }
      };
    },
    makeAction() {
      return {
        onMessage() {},
        send() { state.over = true; state.winner = side; }
      };
    }
  };
}

describe('network versus local research events', () => {
  it.each([true, false])('records only the local player turn when host=%s', async (host) => {
    const side = host ? 0 : 1;
    globalThis.__joinRoom = () => fakeRoom(side);
    await import('../src/netbattle.js');
    try {
      await PM.netbattle.start({ code: 'TEST', host });
      await vi.waitFor(() => expect(events).toHaveLength(1));
      await vi.waitFor(() => expect(PM.netbattle.active).toBe(false));
      expect(PM.netbattle.error).toBe('');
      expect(events[0].category).toBe('collaboration');
      expect(events[0].verb).toBe('turn-completed');
      expect(events[0].data.result.extensions.role).toBe('player' + (side + 1));
      expect(events[0].data.result.extensions.mode).toBe('network-versus');
    } finally {
      PM.netbattle.close();
    }
  });
});
