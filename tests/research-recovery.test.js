import { beforeEach, describe, expect, it, vi } from 'vitest';

const KEY = 'pythomon.research.v1';

function memoryStorage() {
  const data = new Map();
  return {
    getItem(key) { return data.has(key) ? data.get(key) : null; },
    setItem(key, value) { data.set(key, String(value)); }
  };
}

beforeEach(() => {
  vi.resetModules();
  vi.stubGlobal('PM', {});
  globalThis.localStorage = memoryStorage();
});

describe('research session recovery', () => {
  it('ends an orphaned session at its last action instead of the next boot', async () => {
    const sessionId = 's-crash';
    const startedAt = 1700000000000;
    const lastAction = startedAt + 5000;
    globalThis.localStorage.setItem(KEY, JSON.stringify({
      schemaVersion: 1,
      participantId: '11111111-1111-4111-8111-111111111111',
      sessions: [{ id: sessionId, startedAt, endedAt: null, pausedTotal: 0, pausedSince: null, pauseReasons: {} }],
      events: [{
        id: 'last-action', timestamp: new Date(lastAction).toISOString(),
        actor: {}, verb: { id: 'response-submitted' }, object: { id: 'q1' },
        context: { sessionId, category: 'question', extensions: {} }, result: { success: true }
      }],
      droppedEvents: 0,
      currentSessionId: sessionId
    }));
    await import('../src/research-log.js');
    PM.research.init();
    const snap = PM.research.snapshot(lastAction + 86400000);
    expect(snap.sessions[0].endedAt).toBe(lastAction);
    expect(snap.sessions[0].activeMs).toBe(5000);
    expect(snap.currentSessionId).toBeNull();
    expect(snap.events.some((event) => event.verb.id === 'session-ended')).toBe(true);
  });

  it('ends a session without creating and evicting another at the 50-session cap', async () => {
    await import('../src/research-log.js');
    PM.research.init();
    for (let i = 0; i < 50; i++) PM.research.startSession(1700000000000 + i * 1000);
    const current = PM.research.currentSession().id;
    PM.research.endSession(1700000050000);
    const snap = PM.research.snapshot(1700000050000);
    expect(snap.sessions).toHaveLength(50);
    expect(snap.currentSessionId).toBeNull();
    expect(snap.sessions.find((session) => session.id === current).endedAt).toBe(1700000050000);
  });

  it('writes session-started when the next action recreates a cleared log', async () => {
    await import('../src/research-log.js');
    PM.research.init();
    PM.research.clear();
    PM.research.record('question', 'answered', { object: { id: 'q-new' } });
    const events = PM.research.snapshot().events;
    expect(events.map((event) => event.verb.id)).toEqual(['session-started', 'answered']);
  });
});
