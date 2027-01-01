import { beforeAll, describe, expect, it, vi } from 'vitest';

beforeAll(async () => {
  vi.stubGlobal('PM', {});
  await import('../src/research-summary.js');
});

function event(category, verb, extensions, resultExtensions, success = true, sessionId = 'session-secret') {
  return {
    id: 'event-secret',
    timestamp: '2026-12-31T12:00:00.000Z',
    actor: { account: { name: 'participant-secret' } },
    verb: { id: verb, display: verb },
    object: { id: 'question-secret', type: 'quiz' },
    context: {
      category,
      sessionId,
      registration: sessionId,
      extensions: Object.assign({ topic: 'int', tier: 'novice', kind: 'mc', mode: 'elo' }, extensions)
    },
    result: {
      success,
      response: 'raw answer and learner name Ada',
      extensions: resultExtensions || {}
    }
  };
}

function fixture() {
  const events = [];
  for (let i = 0; i < 5; i++) {
    events.push(event('question', 'response-submitted', {}, {
      attempt: 1,
      firstAttempt: true,
      activeMs: 10000,
      elapsedMs: 11000,
      input: 'raw input',
      fullResponse: 'raw full response',
      execution: { error: 'raw code and path' }
    }, i !== 4));
  }
  events.push(event('mastery', 'estimate-updated', {}, {
    eloBefore: 1200,
    eloAfter: 1263,
    bktBefore: 0.6,
    bktAfter: 0.63,
    predictionBefore: 0.7,
    predictionAfter: 0.77
  }));
  for (let i = 0; i < 5; i++) {
    events.push(event('mastery', 'static-selection', {}, {
      prediction: 0.74,
      target: 0.775,
      itemDifficulty: 1290,
      bandHit: true,
      distance: 0.035,
      candidates: [{ questionId: 'candidate-secret', prediction: 0.1 }]
    }));
  }
  return {
    schemaVersion: 1,
    participantId: 'participant-secret',
    currentSessionId: 'session-secret',
    sessions: [{ id: 'session-secret', activeMs: 45000, pausedMs: 5000, startedAt: '2026-12-31' }],
    events
  };
}

describe('anonymous AI adaptation summary', () => {
  it('builds a coarse allowlisted summary from xAPI-like events', () => {
    const built = PM.researchSummary.build(fixture(), { sessionId: 'all', categories: ['session', 'question', 'mastery'] });
    expect(built.summary.schema).toBe('pythomon.adaptation-summary.v1');
    expect(built.summary.sessionCount).toBe('1');
    expect(built.summary.mode).toBe('elo');
    expect(built.summary.activity).toEqual({ responses: '3-5', activeTime: '15-60s', pausedTime: '1-10s' });
    expect(built.summary.topics).toHaveLength(1);
    expect(built.summary.topics[0]).toEqual({
      topic: 'int',
      tier: 'novice',
      responses: '3-5',
      mistakes: '1-2',
      kinds: ['mc'],
      weakestKind: 'mc',
      activeTime: '0-15s',
      firstAttemptAccuracy: 0.8,
      prediction: 0.75,
      elo: 1250,
      bkt: 0.65,
      itemDifficulty: 1300,
      bandHitRate: 1
    });
    expect(built.text).toBe(JSON.stringify(built.summary, null, 2));
    expect(built.ignoredEventCount).toBe(0);
  });

  it('never emits identifiers, raw text, exact timestamps or nested execution details', () => {
    const snapshot = fixture();
    snapshot.events.push(event('reflection', 'completed', { note: 'learner reflection' }, {}, true));
    snapshot.events.push(JSON.parse('{"__proto__":{"polluted":true},"constructor":{"prototype":{"polluted":true}}}'));
    snapshot.events[0].toJSON = function () { throw new Error('must not serialize raw events'); };
    Object.defineProperty(snapshot.events[0].result, 'response', { get() { throw new Error('raw response must not be read'); } });
    const built = PM.researchSummary.build(snapshot, { sessionId: 'all' });
    const text = built.text;
    for (const forbidden of [
      'participant-secret', 'session-secret', 'event-secret', 'question-secret',
      'candidate-secret', '2026-12-31', 'raw answer', 'learner name Ada',
      'raw input', 'raw full response', 'raw code and path', 'learner reflection',
      'polluted', 'questionId', 'participantId', 'registration', 'execution',
      'candidates', 'toJSON'
    ]) {
      expect(text).not.toContain(forbidden);
    }
    expect({}.polluted).toBeUndefined();
    expect(built.ignoredEventCount).toBeGreaterThan(0);
  });

  it('suppresses rates and weakest-kind labels below five answers', () => {
    const snapshot = fixture();
    snapshot.events = snapshot.events.filter((event, index) => index === 0 || index >= 5);
    const built = PM.researchSummary.build(snapshot, { sessionId: 'all' });
    const topic = built.summary.topics[0];
    expect(topic.responses).toBe('1-2');
    expect(topic.firstAttemptAccuracy).toBeUndefined();
    expect(topic.weakestKind).toBeUndefined();
    expect(topic.bandHitRate).toBe(1);
  });

  it('filters the current session without emitting its id', () => {
    const snapshot = fixture();
    const other = event('question', 'response-submitted', { topic: 'str' }, { activeMs: 3000, firstAttempt: true }, true, 'other-secret');
    snapshot.events.push(other);
    snapshot.sessions.push({ id: 'other-secret', activeMs: 90000, pausedMs: 0 });
    const built = PM.researchSummary.build(snapshot, { sessionId: 'current' });
    expect(built.summary.sessionCount).toBe('1');
    expect(built.summary.topics.map((topic) => topic.topic)).toEqual(['int']);
    expect(built.text).not.toContain('other-secret');
  });

  it('rejects empty selections and oversized payloads with fixed errors', () => {
    expect(() => PM.researchSummary.build({ sessions: [], events: [] }, { sessionId: 'all' }))
      .toThrow('No anonymous learning data is available for this selection.');
    const snapshot = fixture();
    const topics = ['basics', 'int', 'bool', 'control', 'list', 'dict', 'str', 'func', 'module', 'class', 'oop', 'typing', 'file', 'data', 'error', 'iter', 'concurrency'];
    for (const topic of topics) {
      for (let i = 0; i < 5; i++) {
        snapshot.events.push(event('question', 'response-submitted', { topic }, { activeMs: 10000, firstAttempt: true }, i !== 4));
      }
      snapshot.events.push(event('mastery', 'estimate-updated', { topic }, {
        eloAfter: 1250, bktAfter: 0.6, predictionAfter: 0.75
      }));
      for (let i = 0; i < 5; i++) {
        snapshot.events.push(event('mastery', 'static-selection', { topic }, {
          itemDifficulty: 0.4, bandHit: true, prediction: 0.75
        }));
      }
    }
    expect(() => PM.researchSummary.build(snapshot, { sessionId: 'all' })).toThrow(/4096-byte limit/);
  });

  it('does not mutate the input snapshot', () => {
    const snapshot = fixture();
    const before = JSON.stringify(snapshot);
    PM.researchSummary.build(snapshot, { sessionId: 'all' });
    expect(JSON.stringify(snapshot)).toBe(before);
  });
});
