import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

const KEY = 'pythomon.research.v1';

function memoryStorage() {
  const data = new Map();
  return {
    data,
    getItem(key) { return data.has(key) ? data.get(key) : null; },
    setItem(key, value) { data.set(key, String(value)); },
    removeItem(key) { data.delete(key); },
    clear() { data.clear(); }
  };
}

beforeAll(async () => {
  vi.stubGlobal('PM', {});
  await import('../src/research-log.js');
});

beforeEach(() => {
  globalThis.localStorage = memoryStorage();
  PM.research.init();
  PM.research.clear();
});

describe('research log persistence', () => {
  it('writes the stored envelope and reloads it through init', () => {
    const stmt = PM.research.record('answer', 'answered', {
      object: { id: 'q1', type: 'question' },
      result: { success: true }
    });
    const raw = globalThis.localStorage.getItem(KEY);
    expect(raw).toBeTruthy();
    const saved = JSON.parse(raw);
    expect(saved.schemaVersion).toBe(1);
    expect(saved.participantId).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i);
    expect(saved.events).toHaveLength(2);
    expect(saved.events[1].id).toBe(stmt.id);
    expect(saved.droppedEvents).toBe(0);
    expect(PM.research.status().storage).toBe('localStorage');

    PM.research.clear();
    expect(PM.research.snapshot().events).toHaveLength(0);
    globalThis.localStorage.setItem(KEY, raw);
    PM.research.init();
    const snap = PM.research.snapshot();
    expect(snap.events).toHaveLength(2);
    expect(snap.events[1].id).toBe(stmt.id);
    expect(snap.participantId).toBe(saved.participantId);
    expect(snap.events[1].actor.account.name).toBe(saved.participantId);
    expect(snap.storageMode).toBe('localStorage');
    expect(snap.storageAvailable).toBe(true);
  });

  it('falls back to memory when localStorage throws and exposes the status', () => {
    const blocked = {
      getItem() { throw new Error('blocked'); },
      setItem() { throw new Error('blocked'); },
      removeItem() { throw new Error('blocked'); }
    };
    globalThis.localStorage = blocked;
    PM.research.init();
    PM.research.clear();
    const stmt = PM.research.record('answer', 'answered', { object: { id: 'q1' } });
    expect(PM.research.status().storage).toBe('memory');
    expect(PM.research.storageStatus()).toBe('memory');
    expect(PM.research.snapshot().events).toHaveLength(2);
    expect(PM.research.snapshot().events[1].id).toBe(stmt.id);
    expect(PM.research.snapshot().events[1].actor).toEqual(stmt.actor);
    expect(PM.research.snapshot().storageMode).toBe('memory');
    expect(PM.research.snapshot().storageAvailable).toBe(false);
    PM.research.init();
    expect(PM.research.snapshot().events).toHaveLength(2);
  });

  it('returns a deep-cloned snapshot with derived signals', () => {
    PM.research.record('answer', 'answered', {
      object: { id: 'q1' },
      extensions: { topic: 'int' },
      result: { success: true, extensions: { nested: { value: 1 } } }
    });
    const snap = PM.research.snapshot();
    expect(Array.isArray(snap.signals)).toBe(true);
    expect(snap.currentSessionId).toBe(PM.research.currentSession().id);
    expect(snap.storageMode).toBe('localStorage');
    expect(snap.storageAvailable).toBe(true);
    const answer = snap.events.find((event) => event.verb.id === 'answered');
    answer.result.extensions.nested.value = 99;
    snap.events.push({ id: 'fake' });
    snap.sessions[0].activeMs = 123456;
    snap.signals.push({ id: 'fake' });
    const again = PM.research.snapshot();
    expect(again.events).toHaveLength(2);
    expect(again.events.find((event) => event.verb.id === 'answered').result.extensions.nested.value).toBe(1);
    expect(again.signals).toHaveLength(0);
  });
});

describe('research log statement shape', () => {
  it('builds an xAPI-like statement and maps known data fields', () => {
    const stmt = PM.research.record('answer', 'answered', {
      timestamp: 1700000005000,
      objectId: 'q1',
      type: 'question',
      extensions: { topic: 'int', tier: 'novice' },
      success: false,
      completion: true,
      duration: 1200,
      response: 'x'.repeat(4500),
      attempts: 2,
      result: { extraDetail: 'seen', extensions: { kind: 'mc' } }
    });
    const session = PM.research.currentSession();
    expect(stmt.id).toMatch(/^[0-9a-f-]{36}$/i);
    expect(stmt.timestamp).toBe(new Date(1700000005000).toISOString());
    const participantId = PM.research.snapshot().participantId;
    expect(stmt.actor).toEqual({
      objectType: 'Agent',
      account: { homePage: 'https://github.com/abderrahim-lectures/pythomon', name: participantId }
    });
    expect(stmt.verb).toEqual({ id: 'answered', display: 'answered' });
    expect(stmt.object).toEqual({ id: 'q1', type: 'question' });
    expect(stmt.context.sessionId).toBe(session.id);
    expect(stmt.context.registration).toBe(session.id);
    expect(stmt.context.category).toBe('answer');
    expect(stmt.context.extensions).toEqual({ topic: 'int', tier: 'novice' });
    expect(stmt.result.success).toBe(false);
    expect(stmt.result.completion).toBe(true);
    expect(stmt.result.duration).toBe(1200);
    expect(stmt.result.response).toHaveLength(4000);
    expect(stmt.result.extensions).toEqual({
      extraDetail: 'seen',
      kind: 'mc',
      attempts: 2
    });
  });

  it('bounds response copies and execution output strings', () => {
    const long = 'x'.repeat(5000);
    const stmt = PM.research.record('question', 'response-submitted', {
      result: {
        response: long,
        extensions: {
          input: long,
          fullResponse: long,
          execution: { error: long, tests: [{ got: long, expect: '6' }] }
        }
      }
    });
    expect(stmt.result.response).toHaveLength(4000);
    expect(stmt.result.extensions.input).toHaveLength(4000);
    expect(stmt.result.extensions.fullResponse).toHaveLength(4000);
    expect(stmt.result.extensions.execution.error).toHaveLength(4000);
    expect(stmt.result.extensions.execution.tests[0].got).toHaveLength(4000);
  });

  it('accepts object verbs and defaults the object when none is supplied', () => {
    const stmt = PM.research.record('battle', { id: 'http://adlnet.gov/expapi/verbs/experienced', display: 'experienced' });
    expect(stmt.verb.id).toBe('http://adlnet.gov/expapi/verbs/experienced');
    expect(stmt.verb.display).toBe('experienced');
    expect(stmt.object).toEqual({ id: 'battle:http://adlnet.gov/expapi/verbs/experienced', type: 'activity' });
    expect(stmt.result).toEqual({});
  });

  it('strips player names, keys, endpoints, tokens and authorization recursively', () => {
    PM.research.record('answer', 'answered', {
      playerName: 'Ada Lovelace',
      apiKey: 'sk-live-1234567890',
      endpoint: 'https://api.example.com/v1',
      token: 'tok-123',
      authorization: 'Bearer topsecret',
      extensions: {
        studentName: 'Grace Hopper',
        headers: { Authorization: 'Bearer nested-token' },
        keep: 'yes'
      },
      result: {
        success: true,
        response: 'safe answer',
        extensions: {
          aiKey: 'sk-other-key-000000',
          nested: {
            playerName: 'Ada Lovelace',
            endpoint: 'https://api.example.com/v1',
            token: 'tok-123',
            note: 'Bearer leaked-token',
            keep: 'inner'
          }
        }
      }
    });
    const persisted = globalThis.localStorage.getItem(KEY);
    const snapshotText = JSON.stringify(PM.research.snapshot());
    for (const text of [persisted, snapshotText]) {
      expect(text).not.toMatch(/Ada Lovelace|Grace Hopper/i);
      expect(text).not.toMatch(/sk-live|sk-other|api\.example\.com|tok-123|topsecret|leaked-token|nested-token/i);
      expect(text).not.toMatch(/playerName|studentName|apiKey|aiKey|endpoint|authorization|token/i);
      expect(text).toContain('safe answer');
    }
    const ext = PM.research.snapshot().events.find((event) => event.verb.id === 'answered').result.extensions;
    expect(ext.nested.keep).toBe('inner');
    expect(ext.nested.note).toBe('[redacted]');
    expect(PM.research.snapshot().events.find((event) => event.verb.id === 'answered').context.extensions.keep).toBe('yes');
  });
});

describe('research log bounds', () => {
  it('keeps at most 2000 events and counts dropped ones', () => {
    const seeded = {
      schemaVersion: 1,
      participantId: '11111111-1111-4111-8111-111111111111',
      sessions: [{ id: 's0', startedAt: 1700000000000, endedAt: null, pausedTotal: 0, pausedSince: null, pauseReasons: {} }],
      events: Array.from({ length: 2000 }, (_, i) => ({
        id: 'e' + i,
        timestamp: new Date(1700000000000 + i).toISOString(),
        actor: { objectType: 'Agent', id: 'anonymous' },
        verb: { id: 'answered', display: 'answered' },
        object: { id: 'q' + i, type: 'activity' },
        context: { sessionId: 's0', category: 'answer', extensions: {} },
        result: {}
      })),
      droppedEvents: 0,
      currentSessionId: 's0'
    };
    globalThis.localStorage.setItem(KEY, JSON.stringify(seeded));
    PM.research.init();
    for (let i = 2000; i < 2005; i++) {
      PM.research.record('answer', 'answered', { object: { id: 'q' + i }, timestamp: 1700000000000 + i });
    }
    const snap = PM.research.snapshot(1700000010000);
    expect(snap.events).toHaveLength(2000);
    expect(snap.events[0].object.id).toBe('q5');
    expect(snap.events[1999].object.id).toBe('q2004');
    expect(snap.droppedEvents).toBe(5);
  });

  it('keeps at most 50 sessions and drops their events', () => {
    const ids = [];
    for (let i = 0; i < 55; i++) {
      ids.push(PM.research.startSession(1700000000000 + i * 1000).id);
    }
    const snap = PM.research.snapshot(1700000060000);
    expect(snap.sessions).toHaveLength(50);
    expect(snap.sessions[0].id).toBe(ids[5]);
    expect(snap.sessions[49].id).toBe(ids[54]);
    expect(snap.events.some((e) => ids.slice(0, 5).includes(e.context.sessionId))).toBe(false);
    expect(snap.droppedEvents).toBeGreaterThanOrEqual(10);
  });
});

describe('research log session timing', () => {
  it('tracks nested pause reasons and joins their intervals without double counting', () => {
    const t0 = 1700000000000;
    const session = PM.research.startSession(t0);
    PM.research.record('answer', 'answered', { timestamp: t0 + 500, object: { id: 'q1' }, result: { success: false } });
    expect(PM.research.activeMs(t0 + 1000)).toBe(1000);

    PM.research.pause('hidden', t0 + 1000);
    expect(PM.research.pause('hidden', t0 + 1200)).toBeNull();
    expect(PM.research.activeMs(t0 + 2000)).toBe(1000);

    PM.research.pause('menu', t0 + 2000);
    expect(PM.research.activeMs(t0 + 2500)).toBe(1000);

    PM.research.resume('menu', t0 + 3000);
    expect(PM.research.activeMs(t0 + 4000)).toBe(1000);

    PM.research.resume('hidden', t0 + 5000);
    expect(PM.research.activeMs(t0 + 7000)).toBe(3000);

    const view = PM.research.snapshot(t0 + 7000).sessions.find((s) => s.id === session.id);
    expect(view.activeMs).toBe(3000);
    expect(view.pausedMs).toBe(4000);
    expect(view.paused).toBe(false);

    const sessionEvents = PM.research.snapshot(t0 + 7000).events.filter((e) => e.context.sessionId === session.id);
    const paused = sessionEvents.filter((e) => e.verb.id === 'paused');
    const resumed = sessionEvents.filter((e) => e.verb.id === 'resumed');
    expect(paused).toHaveLength(2);
    expect(resumed).toHaveLength(2);
    expect(paused[0].timestamp).toBe(new Date(t0 + 1000).toISOString());
    expect(paused[0].context.extensions).toEqual({ reason: 'hidden', at: t0 + 1000 });
    expect(paused[1].timestamp).toBe(new Date(t0 + 2000).toISOString());
    expect(paused[1].context.extensions.reason).toBe('menu');
    expect(resumed[0].timestamp).toBe(new Date(t0 + 3000).toISOString());
    expect(resumed[0].context.extensions.reason).toBe('menu');
    expect(resumed[1].timestamp).toBe(new Date(t0 + 5000).toISOString());
    expect(resumed[1].context.extensions.reason).toBe('hidden');

    PM.research.startSession(t0 + 8000);
    const ended = PM.research.snapshot(t0 + 9000).sessions.find((s) => s.id === session.id);
    expect(ended.endedAt).toBe(t0 + 8000);
    expect(ended.activeMs).toBe(4000);
    expect(ended.pausedMs).toBe(4000);
    expect(PM.research.currentSession().startedAt).toBe(t0 + 8000);
    expect(PM.research.activeMs(t0 + 9000)).toBe(1000);
  });
});

describe('research log clear scope', () => {
  it('clears one session and its events without touching other sessions', () => {
    const t0 = 1700000000000;
    const a = PM.research.startSession(t0);
    PM.research.record('answer', 'answered', { timestamp: t0 + 100, object: { id: 'a1' } });
    PM.research.record('answer', 'answered', { timestamp: t0 + 200, object: { id: 'a2' } });
    const b = PM.research.startSession(t0 + 1000);
    PM.research.record('answer', 'answered', { timestamp: t0 + 1100, object: { id: 'b1' } });

    expect(PM.research.clear(a.id)).toBe(true);
    let snap = PM.research.snapshot(t0 + 2000);
    expect(snap.sessions.map((s) => s.id)).toEqual([b.id]);
    expect(snap.events.every((e) => e.context.sessionId === b.id)).toBe(true);
    expect(snap.events).toHaveLength(2);
    expect(snap.droppedEvents).toBe(0);
    expect(PM.research.currentSession().id).toBe(b.id);

    expect(PM.research.clear('missing')).toBe(false);
    expect(PM.research.clear()).toBe(true);
    snap = PM.research.snapshot(t0 + 2000);
    expect(snap.sessions).toHaveLength(0);
    expect(snap.events).toHaveLength(0);
    expect(snap.droppedEvents).toBe(0);
    expect(PM.research.currentSession()).toBeNull();
    expect(PM.research.clear(b.id)).toBe(false);

    PM.research.record('answer', 'answered', { timestamp: t0 + 3000, object: { id: 'c1' } });
    expect(PM.research.currentSession()).not.toBeNull();
    expect(PM.research.snapshot(t0 + 4000).events).toHaveLength(2);
  });

  it('reports a failed delete and preserves the persisted events', () => {
    PM.research.record('question', 'answered', { object: { id: 'keep-me' } });
    const storage = globalThis.localStorage;
    globalThis.localStorage = {
      getItem(key) { return storage.getItem(key); },
      setItem() { throw new Error('quota'); }
    };
    expect(PM.research.clear()).toBe(false);
    expect(PM.research.snapshot().events.some((event) => event.object.id === 'keep-me')).toBe(true);
    globalThis.localStorage = storage;
    PM.research.init();
    expect(PM.research.snapshot().events.some((event) => event.object.id === 'keep-me')).toBe(true);
  });
});

describe('research log heuristic signals', () => {
  const wording = (signal) => {
    expect(signal.heuristic).toBe(true);
    expect(signal.kind).toBe('heuristic');
    expect(signal.label).toMatch(/heuristic/i);
    expect(signal.message).toMatch(/possible frustration indicator \(heuristic\)/i);
    expect(signal.message).not.toMatch(/\b(is|are|feels?)\s+(frustrated|angry|upset|anxious)\b/i);
    expect(signal.message).not.toMatch(/emotion/i);
  };

  it('returns no signals for a clean session', () => {
    const t0 = 1700000000000;
    PM.research.startSession(t0);
    PM.research.record('answer', 'answered', { timestamp: t0 + 1000, object: { id: 'q1' }, result: { success: true } });
    expect(PM.research.signals(t0 + 2000)).toEqual([]);
  });

  it('counts only submitted answers in repeated-wrong and rapid-retry signals', () => {
    const t0 = 1700000000000;
    PM.research.startSession(t0);
    PM.research.record('question', 'response-submitted', {
      timestamp: t0 + 100, object: { id: 'q-single' }, result: { success: false }
    });
    PM.research.record('question', 'completed', {
      timestamp: t0 + 200, object: { id: 'q-single' }, result: { success: false }
    });
    PM.research.record('mastery', 'estimate-updated', {
      timestamp: t0 + 300, object: { id: 'q-single' }, result: { success: false }
    });
    expect(PM.research.signals(t0 + 400)).toEqual([]);
  });

  it('measures a nested pause as one union and closes it at session end', () => {
    const t0 = 1700000000000;
    PM.research.startSession(t0);
    PM.research.pause('hidden', t0);
    PM.research.pause('research-dialog', t0 + 50000);
    PM.research.resume('hidden', t0 + 70000);
    PM.research.resume('research-dialog', t0 + 130000);
    let list = PM.research.signals(t0 + 130000);
    expect(list.find((signal) => signal.id === 'long-pauses').evidence.longestPauseMs).toBe(130000);

    PM.research.pause('hidden', t0 + 140000);
    PM.research.startSession(t0 + 270000);
    list = PM.research.signals(t0 + 270000);
    expect(list.find((signal) => signal.id === 'long-pauses').evidence.longestPauseMs).toBe(130000);
  });

  it('detects repeated wrong attempts when spaced out', () => {
    const t0 = 1700000000000;
    PM.research.startSession(t0);
    for (let i = 0; i < 3; i++) {
      PM.research.record('question', 'response-submitted', {
        timestamp: t0 + 10000 + i * 10000,
        object: { id: 'q2' },
        result: { success: false }
      });
    }
    const list = PM.research.signals(t0 + 40000);
    expect(list.map((s) => s.id)).toEqual(['repeated-wrong-attempts']);
    wording(list[0]);
    expect(list[0].evidence).toEqual({ objectId: 'q2', attempts: 3, threshold: 3 });
  });

  it('detects rapid retries inside the short window', () => {
    const t0 = 1700000000000;
    PM.research.startSession(t0);
    [0, 200, 400].forEach((gap) => {
      PM.research.record('question', 'response-submitted', {
        timestamp: t0 + 1000 + gap,
        object: { id: 'q3' },
        result: { success: false }
      });
    });
    const list = PM.research.signals(t0 + 2000);
    const ids = list.map((s) => s.id);
    expect(ids).toContain('rapid-retries');
    expect(ids).toContain('repeated-wrong-attempts');
    const rapid = list.find((s) => s.id === 'rapid-retries');
    wording(rapid);
    expect(rapid.evidence.retries).toBe(2);
    expect(rapid.evidence.windowMs).toBe(3000);
  });

  it('detects long pauses from pause and resume wall times', () => {
    const t0 = 1700000000000;
    PM.research.startSession(t0);
    PM.research.pause('menu', t0 + 1000);
    PM.research.resume('menu', t0 + 1000 + 180000);
    const list = PM.research.signals(t0 + 181001);
    const longPause = list.find((s) => s.id === 'long-pauses');
    expect(longPause).toBeTruthy();
    wording(longPause);
    expect(longPause.evidence.longestPauseMs).toBe(180000);
    expect(longPause.evidence.thresholdMs).toBe(120000);
  });

  it('does not infer abandonment from a system-only session', () => {
    const t0 = 1700000000000;
    PM.research.startSession(t0);
    PM.research.record('system', 'export.previewed', {
      timestamp: t0 + 1000, object: { id: 'export' }, result: { success: false }
    });
    PM.research.startSession(t0 + 2000);
    expect(PM.research.signals(t0 + 3000)).toEqual([]);
  });

  it('detects abandonment of an ended session without a successful answer', () => {
    const t0 = 1700000000000;
    const s1 = PM.research.startSession(t0);
    PM.research.record('question', 'response-submitted', { timestamp: t0 + 1000, object: { id: 'q4' }, result: { success: false } });
    PM.research.startSession(t0 + 2000);
    const list = PM.research.signals(t0 + 3000);
    const abandoned = list.find((s) => s.id === 'abandonment');
    expect(abandoned).toBeTruthy();
    wording(abandoned);
    expect(abandoned.evidence.sessionId).toBe(s1.id);
    expect(abandoned.evidence.reason).toBe('ended-without-success');
  });

  it('detects abandonment of an inactive open session', () => {
    const t0 = 1700000000000;
    PM.research.startSession(t0);
    PM.research.record('question', 'response-submitted', { timestamp: t0 + 1000, object: { id: 'q5' }, result: { success: false } });
    const list = PM.research.signals(t0 + 1000 + 600001);
    const abandoned = list.find((s) => s.id === 'abandonment');
    expect(abandoned).toBeTruthy();
    wording(abandoned);
    expect(abandoned.evidence.reason).toBe('inactive');
  });
});
