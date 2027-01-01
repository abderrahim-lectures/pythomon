import { beforeAll, describe, expect, it, vi } from 'vitest';

beforeAll(async () => {
  vi.stubGlobal('PM', {});
  await import('../src/research-export.js');
});

function makeSnapshot(overrides = {}) {
  const base = {
    schemaVersion: 2,
    participantId: 'p-042',
    playerName: 'Secret Player',
    aiConfig: { endpoint: 'https://secret.example/v1', key: 'sk-secret', model: 'secret-model' },
    endpoint: 'https://secret.example/v1',
    key: 'sk-secret',
    token: 'tok-secret',
    authorization: 'Bearer secret',
    sessions: [
      {
        id: 's-old',
        startAt: '2026-01-01T10:00:00.000Z',
        endAt: '2026-01-01T10:30:00.000Z',
        activeMs: 1200000,
        pausedMs: 60000,
        playerName: 'Secret Player',
        note: 'private session note'
      },
      {
        id: 's-cur',
        startAt: '2026-01-02T10:00:00.000Z',
        endAt: null,
        activeMs: 500000,
        pausedMs: 10000,
        token: 'tok-session'
      }
    ],
    events: [
      {
        id: 'e1',
        timestamp: '2026-01-02T10:01:00.000Z',
        actor: 'player',
        verb: 'answered',
        object: {
          questionId: 'int-n1',
          topic: 'int',
          tier: 'novice',
          kind: 'mc',
          prompt: 'free question text',
          note: 'private object note'
        },
        context: {
          sessionId: 's-cur',
          category: 'question',
          extensions: {
            durationMs: 12000,
            attempts: 2,
            mistakes: 1,
            mistakeKinds: ['off-by-one'],
            hintUsed: true,
            playerName: 'Secret Player',
            endpoint: 'https://secret.example/v1',
            key: 'sk-secret',
            token: 'tok-secret',
            authorization: 'Bearer secret',
            notes: 'free note here'
          }
        },
        result: {
          success: false,
          correct: false,
          score: 0,
          response: 'print(1+1)',
          answer: '2',
          note: 'private result note'
        },
        playerName: 'Secret Player',
        token: 'tok-root'
      },
      {
        id: 'e2',
        timestamp: '2026-01-02T10:02:00.000Z',
        actor: 'player',
        verb: 'reflected',
        object: { type: 'reflection' },
        context: {
          sessionId: 's-cur',
          category: 'reflection',
          extensions: { note: 'my reflection note', durationMs: 1000 }
        },
        result: { skipped: true }
      },
      {
        id: 'e3',
        timestamp: '2026-01-01T10:05:00.000Z',
        actor: 'system',
        verb: 'mastered',
        object: { topic: 'list', tier: 'novice', kind: 'code' },
        context: {
          sessionId: 's-old',
          category: 'mastery',
          extensions: { durationMs: 70000, attempts: 3, mistakes: 3, signal: 'retry-loop' }
        },
        result: { success: true, correct: true, score: 1 }
      },
      {
        id: 'e4',
        timestamp: '2026-01-02T10:03:00.000Z',
        actor: 'player',
        verb: 'session-paused',
        object: {},
        context: { sessionId: 's-cur', category: 'session', extensions: { pausedMs: 5000 } },
        result: {}
      },
      {
        id: 'e5',
        timestamp: '2026-01-02T10:04:00.000Z',
        actor: 'player',
        verb: 'feedback-shown',
        object: { questionId: 'str-n2', topic: 'str', tier: 'novice', kind: 'fill' },
        context: {
          sessionId: 's-cur',
          category: 'feedback',
          extensions: { durationMs: 1100, mistakeKinds: ['syntax'], signal: 'fast-guess' }
        },
        result: { correct: false, score: -5 }
      },
      {
        id: 'e6',
        timestamp: '2026-01-02T10:05:00.000Z',
        actor: 'system',
        verb: 'progressed',
        object: { topic: 'int' },
        context: {
          sessionId: 's-cur',
          category: 'progression',
          extensions: { band: 'zpd', rate: 0.78 }
        },
        result: { completed: true, success: true }
      }
    ],
    droppedEvents: 3,
    storageAvailable: false
  };
  return { ...base, ...overrides };
}

const FORBIDDEN_VALUES = [
  'Secret Player', 'sk-secret', 'tok-secret', 'Bearer secret',
  'https://secret.example/v1', 'secret-model', 'private object note',
  'private result note', 'private session note', 'free note here',
  'my reflection note', 'free question text', 'print(1+1)'
];

function collectKeys(value, out = []) {
  if (Array.isArray(value)) {
    for (const item of value) collectKeys(item, out);
  } else if (value && typeof value === 'object') {
    for (const [key, child] of Object.entries(value)) {
      out.push(key);
      collectKeys(child, out);
    }
  }
  return out;
}

function parseCsv(text) {
  const rows = [];
  let row = [];
  let cell = '';
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          cell += '"';
          i++;
        } else {
          quoted = false;
        }
      } else {
        cell += ch;
      }
    } else if (ch === '"') {
      quoted = true;
    } else if (ch === ',') {
      row.push(cell);
      cell = '';
    } else if (ch === '\r' && text[i + 1] === '\n') {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
      i++;
    } else if (ch === '\n') {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
    } else {
      cell += ch;
    }
  }
  if (cell.length || row.length) {
    row.push(cell);
    rows.push(row);
  }
  return rows;
}

describe('researchExport buildExport', () => {
  it('returns JSON with allowlisted data, metadata and a matching filename/mime', () => {
    const snap = makeSnapshot();
    const result = PM.researchExport.buildExport(snap, { format: 'json' });
    expect(result.filename).toBe('pythomon-research-p-042-all.json');
    expect(result.mime).toBe('application/json');
    expect(result.count).toBe(6);
    expect(result.warnings).toHaveLength(2);
    expect(result.metadata).toMatchObject({
      schemaVersion: 2,
      format: 'json',
      sessionFilter: 'all',
      categories: ['session', 'question', 'feedback', 'mastery', 'reflection', 'progression', 'collaboration', 'signal', 'system'],
      includeResponseText: false,
      eventCount: 6,
      droppedEvents: 3,
      storageAvailable: false
    });
    const parsed = JSON.parse(result.text);
    expect(parsed.participantId).toBe('p-042');
    expect(parsed.droppedEvents).toBe(3);
    expect(parsed.storageAvailable).toBe(false);
    expect(parsed.metadata).toMatchObject({ sessionFilter: 'all', eventCount: 6 });
    expect(parsed.sessions).toHaveLength(2);
    expect(parsed.events).toHaveLength(6);
    const e1 = parsed.events.find((e) => e.id === 'e1');
    expect(e1.object).toEqual({ questionId: 'int-n1', topic: 'int', tier: 'novice', kind: 'mc' });
    expect(e1.result).toEqual({ success: false, correct: false, score: 0 });
    expect(e1.extensions).toMatchObject({
      durationMs: 12000, attempts: 2, mistakes: 1, mistakeKinds: ['off-by-one'], hintUsed: true
    });
  });

  it('filters by all, current and specific sessions', () => {
    const snap = makeSnapshot();
    const all = PM.researchExport.buildExport(snap, { sessionId: 'all' });
    expect(all.count).toBe(6);
    expect(JSON.parse(all.text).sessions.map((s) => s.id)).toEqual(['s-old', 's-cur']);

    const current = PM.researchExport.buildExport(snap, { sessionId: 'current' });
    expect(current.metadata.sessionFilter).toBe('current');
    expect(current.metadata.resolvedSessionId).toBe('s-cur');
    expect(current.count).toBe(5);
    expect(JSON.parse(current.text).sessions.map((s) => s.id)).toEqual(['s-cur']);
    expect(JSON.parse(current.text).events.every((e) => e.sessionId === 's-cur')).toBe(true);

    const specific = PM.researchExport.buildExport(snap, { sessionId: 's-old' });
    expect(specific.metadata.sessionFilter).toBe('specific');
    expect(specific.metadata.resolvedSessionId).toBe('s-old');
    expect(specific.count).toBe(1);
    expect(specific.filename).toBe('pythomon-research-p-042-s-old.json');
    expect(JSON.parse(specific.text).events[0].id).toBe('e3');
  });

  it('resolves current to the latest session when none is open', () => {
    const snap = makeSnapshot({
      currentSessionId: undefined,
      sessions: [
        { id: 's1', startAt: '2026-01-01T10:00:00.000Z', endAt: '2026-01-01T11:00:00.000Z', activeMs: 10, pausedMs: 0 },
        { id: 's2', startAt: '2026-01-03T10:00:00.000Z', endAt: '2026-01-03T11:00:00.000Z', activeMs: 10, pausedMs: 0 }
      ],
      events: makeSnapshot().events.map((e) => ({
        ...e,
        context: { ...e.context, sessionId: 's2' }
      }))
    });
    const current = PM.researchExport.buildExport(snap, { sessionId: 'current' });
    expect(current.metadata.resolvedSessionId).toBe('s2');
    expect(current.count).toBe(6);
  });

  it('filters by categories and excludes unrecognized categories with a warning', () => {
    const snap = makeSnapshot();
    snap.events.push({
      id: 'e-unknown',
      timestamp: '2026-01-02T10:06:00.000Z',
      actor: 'player',
      verb: 'unknown',
      object: {},
      context: { sessionId: 's-cur', category: 'mystery', extensions: { key: 'sk-secret' } },
      result: {}
    });
    const result = PM.researchExport.buildExport(snap, {
      categories: ['question', 'feedback']
    });
    expect(result.count).toBe(2);
    expect(result.metadata.categories).toEqual(['question', 'feedback']);
    expect(result.warnings.some((w) => /unrecognized category/.test(w))).toBe(true);
    const parsed = JSON.parse(result.text);
    expect(parsed.events.map((e) => e.id)).toEqual(['e1', 'e5']);
    expect(result.text).not.toContain('sk-secret');
  });

  it('rejects empty selections with clear errors', () => {
    const snap = makeSnapshot();
    expect(() => PM.researchExport.buildExport(snap, { categories: [] })).toThrow(/empty selection/i);
    expect(() => PM.researchExport.buildExport(snap, { sessionId: 'missing' })).toThrow(/empty selection/i);
    expect(() => PM.researchExport.buildExport(snap, { categories: ['question'], sessionId: 's-old' }))
      .toThrow(/empty selection/i);
    expect(() => PM.researchExport.buildExport(makeSnapshot({ events: [], sessions: [] })))
      .toThrow(/empty selection/i);
    expect(() => PM.researchExport.buildExport(makeSnapshot({ currentSessionId: 'nope', sessions: [] }), { sessionId: 'current' }))
      .toThrow(/empty selection/i);
    expect(() => PM.researchExport.buildExport(snap, { format: 'xml' })).toThrow(/unsupported export format/i);
    expect(() => PM.researchExport.buildExport(snap, { categories: ['nope'] })).toThrow(/unsupported export category/i);
  });

  it('serves identical text for preview and Blob download', async () => {
    const result = PM.researchExport.buildExport(makeSnapshot(), { format: 'txt' });
    const blob = new Blob([result.text], { type: result.mime });
    expect(await blob.text()).toBe(result.text);
    expect(blob.type).toBe('text/plain;charset=utf-8');
  });

  it('never exports names, keys, free text or raw answers by default', () => {
    const snap = makeSnapshot();
    for (const format of ['json', 'csv', 'txt']) {
      const result = PM.researchExport.buildExport(snap, { format });
      for (const value of FORBIDDEN_VALUES) {
        expect(result.text).not.toContain(value);
      }
      if (format === 'json') {
        const keys = collectKeys(JSON.parse(result.text));
        for (const forbidden of ['playerName', 'aiConfig', 'endpoint', 'key', 'token', 'authorization', 'notes', 'note', 'response', 'answer', 'responseText']) {
          expect(keys).not.toContain(forbidden);
        }
      }
      if (format === 'csv') {
        const header = parseCsv(result.text)[0];
        expect(header).not.toContain('responseText');
      }
    }
  });

  it('includes response text only when requested and adds a warning', () => {
    const snap = makeSnapshot();
    const result = PM.researchExport.buildExport(snap, {
      format: 'json',
      categories: ['question'],
      includeResponseText: true
    });
    expect(result.count).toBe(1);
    expect(result.metadata.includeResponseText).toBe(true);
    expect(result.warnings.some((w) => /response text/i.test(w))).toBe(true);
    expect(result.text).toContain('print(1+1)');
    const event = JSON.parse(result.text).events[0];
    expect(event.responseText).toBe('print(1+1)');
    expect(event.result).toEqual({ success: false, correct: false, score: 0 });

    const csv = PM.researchExport.buildExport(snap, {
      format: 'csv',
      categories: ['question'],
      includeResponseText: true
    });
    const rows = parseCsv(csv.text);
    expect(rows[0]).toContain('responseText');
    expect(rows[1][rows[0].indexOf('responseText')]).toBe('print(1+1)');

    const txt = PM.researchExport.buildExport(snap, {
      format: 'txt',
      categories: ['question'],
      includeResponseText: true
    });
    expect(txt.text).toContain('response: print(1+1)');
    expect(txt.text).toContain('Response text included: yes');

    const none = PM.researchExport.buildExport(
      makeSnapshot({ events: [makeSnapshot().events[3]] }),
      { includeResponseText: true }
    );
    expect(none.warnings.some((w) => /response text/i.test(w))).toBe(true);
  });

  it('writes CSV with useful timing/question/result fields and safe quoting/prefixes', () => {
    const snap = makeSnapshot();
    const result = PM.researchExport.buildExport(snap, { format: 'csv' });
    expect(result.filename).toBe('pythomon-research-p-042-all.csv');
    expect(result.mime).toBe('text/csv;charset=utf-8');
    const rows = parseCsv(result.text);
    expect(rows[0]).toEqual([
      'eventId', 'timestamp', 'sessionId', 'actor', 'verb', 'category',
      'questionId', 'topic', 'tier', 'kind', 'success', 'correct', 'completion',
      'score', 'durationMs', 'activeMs', 'pausedMs', 'duration', 'attempts', 'mistakes', 'mistakeKinds',
      'hintUsed', 'details'
    ]);
    expect(rows).toHaveLength(7);
    const header = rows[0];
    const e1 = rows[1];
    expect(e1[header.indexOf('eventId')]).toBe('e1');
    expect(e1[header.indexOf('questionId')]).toBe('int-n1');
    expect(e1[header.indexOf('topic')]).toBe('int');
    expect(e1[header.indexOf('correct')]).toBe('false');
    expect(e1[header.indexOf('durationMs')]).toBe('12000');
    expect(e1[header.indexOf('attempts')]).toBe('2');
    expect(e1[header.indexOf('mistakes')]).toBe('1');
    expect(e1[header.indexOf('mistakeKinds')]).toBe('off-by-one');
    expect(e1[header.indexOf('hintUsed')]).toBe('true');

    const e5 = rows.find((r) => r[0] === 'e5');
    expect(e5[header.indexOf('score')]).toBe('-5');
    expect(e5[header.indexOf('mistakeKinds')]).toBe('syntax');
  });

  it('prefixes formula-leading CSV text including whitespace/control chars and handles newlines/unicode', () => {
    const events = [
      {
        id: 'f1', timestamp: '2026-01-02T10:00:00.000Z', actor: '=SUM(A1)', verb: '+1+2',
        object: { questionId: '  @cmd', topic: '\u0000-1', kind: 'line1\nline2', tier: 'émoji 🐍' },
        context: { sessionId: 's1', category: 'question', extensions: {} },
        result: { correct: false, score: -5 }
      },
      {
        id: 'f2', timestamp: '2026-01-02T10:01:00.000Z', actor: '\t=1+1', verb: 'safe, "quoted"',
        object: { questionId: 'say "hi"\nnext' },
        context: { sessionId: 's1', category: 'question', extensions: {} },
        result: { correct: true }
      }
    ];
    const snap = makeSnapshot({
      sessions: [{ id: 's1', startAt: 1, endAt: 2, activeMs: 1, pausedMs: 0 }],
      events,
      currentSessionId: 's1'
    });
    const result = PM.researchExport.buildExport(snap, { format: 'csv', sessionId: 's1' });
    const rows = parseCsv(result.text);
    const header = rows[0];
    const f1 = rows[1];
    const f2 = rows[2];
    expect(f1[header.indexOf('actor')]).toBe("'=SUM(A1)");
    expect(f1[header.indexOf('verb')]).toBe("'+1+2");
    expect(f1[header.indexOf('questionId')]).toBe("'  @cmd");
    expect(f1[header.indexOf('topic')]).toBe("'\u0000-1");
    expect(f1[header.indexOf('kind')]).toBe('line1\nline2');
    expect(f1[header.indexOf('tier')]).toBe('émoji 🐍');
    expect(f1[header.indexOf('score')]).toBe('-5');
    expect(f2[header.indexOf('actor')]).toBe("'\t=1+1");
    expect(f2[header.indexOf('verb')]).toBe('safe, "quoted"');
    expect(f2[header.indexOf('questionId')]).toBe('say "hi"\nnext');
    const textColumns = ['actor', 'verb', 'questionId', 'topic', 'kind', 'tier'];
    for (const row of rows.slice(1)) {
      for (const column of textColumns) {
        expect(row[header.indexOf(column)]).not.toMatch(/^[\s\u0000-\u001F]*[=+\-@]/);
      }
    }
    expect(result.text).toContain('"safe, ""quoted"""');
    expect(result.text).toContain('"line1\nline2"');
  });

  it('writes human-readable TXT with sessions, timestamps, durations, mistakes and heuristic signals', () => {
    const result = PM.researchExport.buildExport(makeSnapshot(), { format: 'txt' });
    expect(result.filename).toBe('pythomon-research-p-042-all.txt');
    expect(result.mime).toBe('text/plain;charset=utf-8');
    expect(result.text).toContain('Pythomon research export');
    expect(result.text).toContain('Participant: p-042');
    expect(result.text).toContain('Dropped events: 3');
    expect(result.text).toContain('Storage available: no');
    expect(result.text).toContain('Session s-cur: start=2026-01-02T10:00:00.000Z end=open active=500000ms paused=10000ms');
    expect(result.text).toContain('Session s-old: start=2026-01-01T10:00:00.000Z end=2026-01-01T10:30:00.000Z active=1200000ms paused=60000ms');
    expect(result.text).toContain('[2026-01-02T10:01:00.000Z] question player answered question=int-n1 topic=int tier=novice kind=mc correct=false success=false score=0 duration=12000ms attempts=2 mistakes=1 mistakeKinds=off-by-one hintUsed=true');
    expect(result.text).toContain('signals: incorrect response; retried (2 attempts); mistakes recorded (1); hint used');
    expect(result.text).toContain('signals: retried (3 attempts); mistakes recorded (3); repeated errors; long duration (70000ms); retry-loop');
    expect(result.text).toContain('signals: incorrect response; fast incorrect answer; fast-guess');
    expect(result.text).toContain('Warning: 3 dropped event(s)');
  });

  it('reports dropped events and storage availability in all formats', () => {
    for (const format of ['json', 'csv', 'txt']) {
      const result = PM.researchExport.buildExport(makeSnapshot(), { format });
      expect(result.metadata.droppedEvents).toBe(3);
      expect(result.metadata.storageAvailable).toBe(false);
      expect(result.warnings.some((w) => /dropped event/.test(w))).toBe(true);
      expect(result.warnings.some((w) => /storage was unavailable/.test(w))).toBe(true);
      if (format === 'json') {
        const parsed = JSON.parse(result.text);
        expect(parsed.droppedEvents).toBe(3);
        expect(parsed.storageAvailable).toBe(false);
      } else if (format === 'txt') {
        expect(result.text).toContain('Dropped events: 3');
        expect(result.text).toContain('Storage available: no');
      } else {
        expect(result.metadata.droppedEvents).toBe(3);
      }
    }
  });

  it('accepts xAPI nested actor, verb, result extensions and startedAt/endedAt sessions', () => {
    const xapi = {
      schemaVersion: 2,
      participantId: 'p-777',
      currentSessionId: 'sx',
      sessions: [
        {
          id: 'sx',
          startedAt: '2026-02-01T09:00:00.000Z',
          endedAt: null,
          activeMs: 1000,
          pausedMs: 200,
          playerName: 'Secret Player'
        }
      ],
      events: [
        {
          id: 'x1',
          timestamp: '2026-02-01T09:01:00.000Z',
          actor: { account: { name: 'p-777' }, id: 'actor-id', playerName: 'Secret Player' },
          verb: {
            id: 'http://adlnet.gov/expapi/verbs/answered',
            display: { 'en-US': 'answered' }
          },
          object: {
            id: 'http://example/q1',
            type: 'question',
            questionId: 'int-n9',
            topic: 'int',
            tier: 'novice',
            kind: 'mc'
          },
          context: {
            sessionId: 'sx',
            category: 'question',
            extensions: { hintUsed: true, notes: 'hidden context note' }
          },
          result: {
            success: false,
            completion: true,
            duration: 'PT12.5S',
            score: 0,
            extensions: {
              attempts: 2,
              mistakes: 1,
              mistakeKinds: ['syntax'],
              durationMs: 12500,
              signal: 'retry-loop',
              playerName: 'Secret Player',
              key: 'sk-secret',
              endpoint: 'https://secret.example/v1',
              token: 'tok-secret',
              authorization: 'Bearer secret',
              response: 'hidden-answer'
            }
          }
        },
        {
          id: 'x2',
          timestamp: '2026-02-01T09:02:00.000Z',
          actor: { id: 'actor-2' },
          verb: { id: 'http://adlnet.gov/expapi/verbs/completed', display: { en: 'completed' } },
          object: { topic: 'int' },
          context: { sessionId: 'sx', category: 'progression' },
          result: { completion: true, success: true }
        }
      ],
      droppedEvents: 1,
      storageAvailable: true
    };
    const result = PM.researchExport.buildExport(xapi, { sessionId: 'current', format: 'json' });
    expect(result.metadata).toMatchObject({
      sessionFilter: 'current',
      resolvedSessionId: 'sx',
      droppedEvents: 1,
      storageAvailable: true
    });
    expect(result.warnings.some((w) => /storage was unavailable/.test(w))).toBe(false);
    const parsed = JSON.parse(result.text);
    expect(parsed.sessions[0]).toEqual({
      id: 'sx',
      startAt: '2026-02-01T09:00:00.000Z',
      endAt: null,
      activeMs: 1000,
      pausedMs: 200
    });
    const x1 = parsed.events.find((e) => e.id === 'x1');
    expect(x1.actor).toBe('p-777');
    expect(x1.verb).toBe('answered');
    expect(x1.verbId).toBe('http://adlnet.gov/expapi/verbs/answered');
    expect(x1.result).toEqual({ success: false, completion: true, duration: 'PT12.5S', score: 0 });
    expect(x1.extensions).toMatchObject({
      hintUsed: true,
      attempts: 2,
      mistakes: 1,
      mistakeKinds: ['syntax'],
      durationMs: 12500,
      signal: 'retry-loop'
    });
    const x2 = parsed.events.find((e) => e.id === 'x2');
    expect(x2.actor).toBe('actor-2');
    expect(x2.verb).toBe('completed');
    for (const secret of ['Secret Player', 'hidden context note', 'sk-secret', 'tok-secret',
      'Bearer secret', 'https://secret.example/v1', 'hidden-answer']) {
      expect(result.text).not.toContain(secret);
    }

    const csv = PM.researchExport.buildExport(xapi, { format: 'csv' });
    const rows = parseCsv(csv.text);
    const header = rows[0];
    const row = rows.find((r) => r[0] === 'x1');
    expect(row[header.indexOf('actor')]).toBe('p-777');
    expect(row[header.indexOf('verb')]).toBe('answered');
    expect(row[header.indexOf('completion')]).toBe('true');
    expect(row[header.indexOf('durationMs')]).toBe('12500');
    expect(row[header.indexOf('duration')]).toBe('PT12.5S');
    expect(row[header.indexOf('attempts')]).toBe('2');
    expect(row[header.indexOf('mistakes')]).toBe('1');
    expect(row[header.indexOf('mistakeKinds')]).toBe('syntax');
    expect(row[header.indexOf('hintUsed')]).toBe('true');

    const txt = PM.researchExport.buildExport(xapi, { format: 'txt', sessionId: 'current' });
    expect(txt.text).toContain('Session sx: start=2026-02-01T09:00:00.000Z end=open active=1000ms paused=200ms');
    expect(txt.text).toContain('completion=true');
    expect(txt.text).toContain('duration=PT12.5S (12500ms)');
    expect(txt.text).toContain('signals: incorrect response; retried (2 attempts); mistakes recorded (1); hint used; retry-loop');
    expect(txt.text).toContain('progression actor-2 completed topic=int success=true completion=true');
    expect(txt.text).toContain('Storage available: yes');

    const withResponse = PM.researchExport.buildExport(xapi, {
      format: 'json',
      includeResponseText: true
    });
    expect(withResponse.text).toContain('hidden-answer');
    expect(withResponse.warnings.some((w) => /response text/i.test(w))).toBe(true);
  });

  it('preserves selection, execution, history, reflection and collaboration details', () => {
    const snapshot = {
      schemaVersion: 1,
      participantId: 'p-detail',
      currentSessionId: 's-detail',
      storageAvailable: true,
      sessions: [{ id: 's-detail', startAt: 1, endAt: null, activeMs: 50, pausedMs: 5 }],
      events: [
        {
          id: 'detail-1', timestamp: 10,
          actor: { account: { name: 'p-detail' } }, verb: { id: 'static-selection' },
          object: { id: 'int-n4', type: 'quiz' },
          context: { sessionId: 's-detail', category: 'mastery', extensions: { branch: 'static' } },
          result: {
            completion: true,
            extensions: {
              prediction: 0.775, bandHit: true, itemDifficulty: 1000,
              eloBefore: 1100, eloAfter: 1105, bktBefore: 0.2, bktAfter: 0.3,
              candidates: [{ questionId: 'int-n4', difficulty: 1000, prediction: 0.775, endpoint: 'secret-endpoint' }],
              execution: { error: 'TypeError: Alice Smith\nlearner_name = "Alice Smith"', timeout: false, tests: [{ pass: true, got: 'secret-output', expect: '6' }] },
              attemptHistory: [{ success: false, at: 4 }, { success: true, at: 8 }],
              origin: 'empty-save', role: 'player2', move: 'TAP', damage: 9
            }
          }
        }
      ]
    };
    const anonymous = PM.researchExport.buildExport(snapshot, { format: 'json' });
    const event = JSON.parse(anonymous.text).events[0];
    expect(event.extensions).toMatchObject({
      branch: 'static', prediction: 0.775, bandHit: true, itemDifficulty: 1000,
      eloBefore: 1100, eloAfter: 1105, bktBefore: 0.2, bktAfter: 0.3,
      origin: 'empty-save', role: 'player2', move: 'TAP', damage: 9
    });
    expect(event.extensions.candidates[0].questionId).toBe('int-n4');
    expect(event.extensions.candidates[0].endpoint).toBeUndefined();
    expect(event.extensions.attemptHistory).toHaveLength(2);
    expect(event.extensions.execution).toMatchObject({ timeout: false, testCount: 1, passedCount: 1 });
    expect(event.extensions.execution.error).toBeUndefined();
    expect(event.extensions.execution.tests).toBeUndefined();
    expect(anonymous.text).not.toContain('secret-output');
    expect(anonymous.text).not.toContain('secret-endpoint');
    expect(anonymous.text).not.toContain('Alice Smith');

    const csv = PM.researchExport.buildExport(snapshot, { format: 'csv' });
    const header = parseCsv(csv.text)[0];
    const row = parseCsv(csv.text)[1];
    const details = JSON.parse(row[header.indexOf('details')]);
    expect(details.prediction).toBe(0.775);
    expect(details.attemptHistory).toHaveLength(2);

    const withText = PM.researchExport.buildExport(snapshot, {
      format: 'json', includeResponseText: true
    });
    expect(withText.text).toContain('secret-output');
    expect(withText.text).toContain('Alice Smith');
  });

  it('keeps system audit metadata and resolves the current session id', () => {
    const snapshot = {
      schemaVersion: 1,
      participantId: 'p-system',
      currentSessionId: 's-current',
      storageAvailable: true,
      sessions: [{ id: 's-current', startAt: 1, endAt: null, activeMs: 50, pausedMs: 0 }],
      events: [{
        id: 'system-1', timestamp: 2, actor: { account: { name: 'p-system' } },
        verb: { id: 'export.downloaded' }, object: { id: 'export', type: 'activity' },
        context: { sessionId: 's-current', category: 'system', extensions: {} },
        result: { success: true, extensions: {
          format: 'json', sessionId: 'current', categories: ['question'],
          includeResponseText: false, eventCount: 4, attempt: 2, scope: 'session'
        } }
      }]
    };
    const result = PM.researchExport.buildExport(snapshot, {
      format: 'json', sessionId: 'current', categories: ['system']
    });
    expect(result.metadata.sessionId).toBe('s-current');
    expect(JSON.parse(result.text).events[0].extensions).toMatchObject({
      format: 'json', sessionId: 'current', categories: ['question'],
      includeResponseText: false, eventCount: 4, attempt: 2, scope: 'session'
    });
  });

  it('exports elapsed, active and paused durations in CSV and TXT', () => {
    const snapshot = {
      schemaVersion: 1,
      participantId: 'p-time',
      currentSessionId: 's-time',
      storageAvailable: true,
      sessions: [{ id: 's-time', startAt: 1, endAt: null, activeMs: 1000, pausedMs: 200 }],
      events: [{
        id: 'time-1', timestamp: 2, actor: { account: { name: 'p-time' } },
        verb: { id: 'response-submitted' }, object: { id: 'q-time', type: 'quiz' },
        context: { sessionId: 's-time', category: 'question', extensions: {} },
        result: { success: false, extensions: { elapsedMs: 1200, activeMs: 1000, pausedMs: 200, attempt: 2 } }
      }]
    };
    const csv = PM.researchExport.buildExport(snapshot, { format: 'csv' });
    const rows = parseCsv(csv.text);
    const row = Object.fromEntries(rows[0].map((key, index) => [key, rows[1][index]]));
    expect(row.durationMs).toBe('1200');
    expect(row.activeMs).toBe('1000');
    expect(row.pausedMs).toBe('200');
    expect(JSON.parse(row.details).attempt).toBe(2);
    const txt = PM.researchExport.buildExport(snapshot, { format: 'txt' }).text;
    expect(txt).toContain('duration=1200ms');
    expect(txt).toContain('active=1000ms');
    expect(txt).toContain('paused=200ms');
    expect(txt).toContain('They do not measure emotions.');
  });

  it('exports only safe AI-adaptation audit counts', () => {
    const snapshot = {
      schemaVersion: 1,
      participantId: 'p-ai',
      currentSessionId: 's-ai',
      sessions: [{ id: 's-ai', activeMs: 50, pausedMs: 0 }],
      events: [{
        id: 'ai-1', timestamp: 2, actor: { account: { name: 'p-ai' } },
        verb: { id: 'adaptive-analysis' }, object: { id: 'adaptive-analysis', type: 'estimate' },
        context: { sessionId: 's-ai', category: 'mastery', extensions: { branch: 'ai-adaptive', modelCount: 2, targetCount: 1 } },
        result: { success: true, extensions: {
          branch: 'ai-adaptive', modelCount: 2, targetCount: 1, accepted: 1, rejected: 0,
          model: 'model-a', summary: 'anonymous summary text', endpoint: 'https://secret.example'
        } }
      }]
    };
    const result = PM.researchExport.buildExport(snapshot, { format: 'json', categories: ['mastery'] });
    const event = JSON.parse(result.text).events[0];
    expect(event.extensions).toMatchObject({ branch: 'ai-adaptive', modelCount: 2, targetCount: 1, accepted: 1, rejected: 0 });
    expect(result.text).not.toContain('model-a');
    expect(result.text).not.toContain('anonymous summary text');
    expect(result.text).not.toContain('secret.example');
  });

  it('does not read localStorage or the game save', () => {
    const descriptor = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
    Object.defineProperty(globalThis, 'localStorage', {
      configurable: true,
      get() { throw new Error('localStorage must not be read'); }
    });
    try {
      const result = PM.researchExport.buildExport(makeSnapshot(), { format: 'json' });
      expect(result.count).toBe(6);
    } finally {
      if (descriptor) Object.defineProperty(globalThis, 'localStorage', descriptor);
      else delete globalThis.localStorage;
    }
  });
});
