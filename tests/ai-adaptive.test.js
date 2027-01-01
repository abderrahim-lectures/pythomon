import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

const SUMMARY = JSON.stringify({ schema: 'pythomon.adaptation-summary.v1', topics: [{ topic: 'int', tier: 'novice', responses: '3-5', kinds: ['mc'] }] }, null, 2);
const target = { topic: 'int', tier: 'novice', kind: 'mc', priority: 0.8 };
let question;

function response(payload, ok = true, status = 200) {
  return {
    ok,
    status,
    text: async () => typeof payload === 'string' ? payload : JSON.stringify(payload)
  };
}

function completion(payload) {
  return response({ choices: [{ message: { content: JSON.stringify(payload) } }] });
}

beforeAll(async () => {
  vi.stubGlobal('PM', { pick: (items) => items[0] });
  await import('../src/curriculum.js');
  await import('../src/story-data.js');
  await import('../src/question-story.js');
  await import('../src/prompts.js');
  await import('../src/ai.js');
  await import('../src/ai-adaptive.js');
  question = PM.questionStory.bind({
    kind: 'mc', topic: 'int', tier: 'novice', prompt: 'What is 2 + 2?',
    code: 'print(2 + 2)', options: ['4', '3', '5', '6'], answer: 0,
    explain: 'Two plus two is four.', difficulty: 0.2
  });
});

beforeEach(() => {
  PM.ai.reset();
  PM.ai._cache = [];
  PM.ai._batch = null;
  PM.ai._cooldown = 0;
  PM.research = { record: vi.fn() };
  PM.data = { trainers: { int: { topic: 'int' }, str: { topic: 'str' } }, SPECIES: {} };
  PM.battleTier = () => 'novice';
  PM.validation = { question: vi.fn(async () => ({ ok: true })) };
  PM.py = { status: 'worker', run: vi.fn(), runUntrusted: vi.fn(), ensureWorker: vi.fn(() => ({})) };
  PM.ai.configure({
    endpoint: 'https://api.example.com/v1',
    key: 'sk-test-key',
    model: 'model-a',
    models: ['model-a', 'model-b']
  });
});

describe('two-path AI adaptation', () => {
  it('keeps model lists in settings and reports multi-model readiness', () => {
    expect(PM.ai.current().models).toEqual(['model-a', 'model-b']);
    expect(PM.ai.status().analysisReady).toBe(true);
    PM.ai.configure({ model: 'model-c', key: 'sk-test-key' });
    expect(PM.ai.current().models).toEqual(['model-c', 'model-a', 'model-b']);
    PM.ai.reset();
    expect(PM.ai.current().models).toHaveLength(1);
    expect(PM.ai.status().analysisReady).toBe(false);
  });

  it('uses only the primary model for normal prefetch', async () => {
    const calls = [];
    vi.stubGlobal('fetch', vi.fn(async (url, options) => {
      calls.push(JSON.parse(options.body));
      return completion({ questions: [] });
    }));
    await PM.ai.prefetch({ topic: 'int', tier: 'novice', used: [], codes: [] });
    expect(calls).toHaveLength(1);
    expect(calls[0].model).toBe('model-a');
  });

  it('requires two distinct models without sending a request', async () => {
    PM.ai.configure({ model: 'model-a', models: ['model-a'], key: 'sk-test-key' });
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    const result = await PM.aiAdaptive.analyzeErrors(SUMMARY);
    expect(result.ok).toBe(false);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('refuses cleartext remote adaptation endpoints', async () => {
    PM.ai.configure({ endpoint: 'http://example.com/v1', key: 'sk-test-key', models: ['model-a', 'model-b'] });
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    expect(PM.ai.status().analysisReady).toBe(false);
    const result = await PM.aiAdaptive.analyzeErrors(SUMMARY);
    expect(result.ok).toBe(false);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('merges targets deterministically when model order changes', () => {
    const first = [
      { model: 'model-a', targets: [target, { topic: 'str', tier: 'novice', kind: 'fill', priority: 0.6 }] },
      { model: 'model-b', targets: [target, { topic: 'str', tier: 'novice', kind: 'fill', priority: 0.4 }] }
    ];
    const reversed = [first[1], first[0]];
    expect(PM.aiAdaptive.mergeTargets(first)).toEqual(PM.aiAdaptive.mergeTargets(reversed));
    expect(PM.aiAdaptive.mergeTargets(first)[0]).toEqual({ ...target, support: 2 });
  });

  it('rejects targets that have no evidence in the anonymous summary', async () => {
    const calls = [];
    vi.stubGlobal('fetch', vi.fn(async (url, options) => {
      calls.push(JSON.parse(options.body));
      return completion({ targets: [{ topic: 'str', tier: 'novice', kind: 'fill', priority: 0.9 }] });
    }));
    const result = await PM.aiAdaptive.analyzeErrors(SUMMARY);
    expect(result.ok).toBe(false);
    expect(calls).toHaveLength(2);
    expect(PM.ai._cache).toHaveLength(0);
  });

  it('rejects a target tier that differs from the evidence tier', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => completion({
      targets: [{ topic: 'int', tier: 'adept', kind: 'mc', priority: 0.9 }]
    })));
    const result = await PM.aiAdaptive.analyzeErrors(SUMMARY);
    expect(result.ok).toBe(false);
    expect(PM.ai._cache).toHaveLength(0);
  });

  it('requires two valid analyses and redacts provider failures', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => response('secret provider body with sk-test-key and ' + SUMMARY, false, 500)));
    const result = await PM.aiAdaptive.analyzeErrors(SUMMARY);
    expect(result.ok).toBe(false);
    expect(JSON.stringify(result)).not.toContain('secret provider body');
    expect(JSON.stringify(result)).not.toContain('sk-test-key');
    expect(JSON.stringify(result)).not.toContain(SUMMARY);
    expect(PM.ai._cache).toHaveLength(0);
  });

  it('analyzes with two models and generates one validated adaptive question', async () => {
    const calls = [];
    vi.stubGlobal('fetch', vi.fn(async (url, options) => {
      const body = JSON.parse(options.body);
      calls.push(body);
      const system = body.messages[0].content;
      if (/error analysis/i.test(system)) return completion({ targets: [target] });
      return completion({ questions: [question] });
    }));
    const result = await PM.aiAdaptive.run(SUMMARY, {
      used: ['secret-used-id'], codes: ['print(secret-code)'], target: 0.775
    });
    expect(result.ok).toBe(true);
    expect(result.accepted).toBe(1);
    expect(result.targets[0]).toEqual({ ...target, support: 2 });
    expect(calls).toHaveLength(3);
    expect(calls.map((call) => call.model)).toEqual(['model-a', 'model-b', 'model-a']);
    for (const call of calls) {
      expect(call.messages[1].content).toContain(SUMMARY);
      expect(JSON.stringify(call)).not.toContain('secret-used-id');
      expect(JSON.stringify(call)).not.toContain('print(secret-code)');
      expect(JSON.stringify(call)).not.toContain('sk-test-key');
    }
    expect(PM.ai._cache).toHaveLength(1);
    expect(PM.ai._cache[0].adaptive).toBe(true);
    expect(PM.ai._cache[0].validated).toBe(true);
    expect(PM.ai.pick({ topic: 'int', tier: 'novice', kind: 'mc', used: [], codes: [] })).toBe(PM.ai._cache[0]);
    expect(PM.ai.pick({ topic: 'str', tier: 'novice', kind: 'mc', used: [], codes: [] })).not.toBe(PM.ai._cache[0]);
    const audit = JSON.stringify(PM.research.record.mock.calls);
    expect(audit).not.toContain('model-a');
    expect(audit).not.toContain(SUMMARY);
    expect(audit).not.toContain('secret-used-id');
  });

  it('rejects invalid generated questions and keeps the cache empty', async () => {
    PM.validation.question = vi.fn(async () => ({ ok: false }));
    vi.stubGlobal('fetch', vi.fn(async (url, options) => {
      const body = JSON.parse(options.body);
      if (/error analysis/i.test(body.messages[0].content)) return completion({ targets: [target] });
      return completion({ questions: [question] });
    }));
    const result = await PM.aiAdaptive.run(SUMMARY, { used: [], codes: [], target: 0.775 });
    expect(result.ok).toBe(false);
    expect(result.accepted).toBe(0);
    expect(result.rejected).toBe(1);
    expect(PM.ai._cache).toHaveLength(0);
  });

  it('rejects duplicate generated code without sending local history to providers', async () => {
    const calls = [];
    vi.stubGlobal('fetch', vi.fn(async (url, options) => {
      const body = JSON.parse(options.body);
      calls.push(body);
      if (/error analysis/i.test(body.messages[0].content)) return completion({ targets: [target] });
      return completion({ questions: [question] });
    }));
    const result = await PM.aiAdaptive.run(SUMMARY, { used: [], codes: ['print(2 + 2)'], target: 0.775 });
    expect(result.ok).toBe(false);
    expect(result.rejected).toBe(1);
    expect(PM.ai._cache).toHaveLength(0);
    expect(JSON.stringify(calls[2])).not.toContain('print(2 + 2)');
  });

  it('replaces a pending normal entry and stale cleanup cannot remove the adaptive replacement', async () => {
    let rejectOld;
    PM.validation.question = vi.fn(() => new Promise((resolve, reject) => { rejectOld = reject; }));
    const context = { topic: 'int', tier: 'novice', kind: 'mc', used: [], codes: [] };
    PM.ai._ingest([question], context);
    expect(PM.ai._cache).toHaveLength(1);
    PM.validation.question = vi.fn(async () => ({ ok: true }));
    const checked = await PM.ai._validateAndCache(question, context);
    expect(checked.ok).toBe(true);
    expect(PM.ai._cache).toHaveLength(1);
    expect(PM.ai._cache[0].adaptive).toBe(true);
    expect(PM.ai._cache[0].validated).toBe(true);
    rejectOld(new Error('stale normal validation failed'));
    await Promise.resolve();
    await Promise.resolve();
    expect(PM.ai._cache).toHaveLength(1);
    expect(PM.ai._cache[0].adaptive).toBe(true);
  });

  it('rejects all generation when executable validation is unavailable', async () => {
    delete PM.py;
    vi.stubGlobal('fetch', vi.fn(async (url, options) => {
      const body = JSON.parse(options.body);
      if (/error analysis/i.test(body.messages[0].content)) return completion({ targets: [target] });
      return completion({ questions: [question] });
    }));
    const result = await PM.aiAdaptive.run(SUMMARY, { used: [], codes: [], target: 0.775 });
    expect(result.ok).toBe(false);
    expect(result.reason).toMatch(/validation/i);
    expect(PM.ai._cache).toHaveLength(0);
  });

  it('refuses main-thread validation before any untrusted code runs', async () => {
    PM.py.status = 'main';
    PM.py.ensureWorker = vi.fn(() => null);
    PM.validation.question = vi.fn(async () => ({ ok: true }));
    const checked = await PM.ai._validateAndCache(question, { topic: 'int', tier: 'novice', kind: 'mc', used: [], codes: [] });
    expect(checked.ok).toBe(false);
    expect(checked.reason).toBe('validation-unavailable');
    expect(PM.validation.question).not.toHaveBeenCalled();
    expect(PM.ai._cache).toHaveLength(0);
  });

  it('rejects a target whose topic has no battle context', async () => {
    PM.data.trainers = { str: { topic: 'str' } };
    vi.stubGlobal('fetch', vi.fn(async () => completion({ targets: [target] })));
    const result = await PM.aiAdaptive.analyzeErrors(SUMMARY);
    expect(result.ok).toBe(false);
    expect(PM.ai._cache).toHaveLength(0);
  });

  it('rejects a target whose tier differs from the current battle tier', async () => {
    PM.battleTier = () => 'apprentice';
    vi.stubGlobal('fetch', vi.fn(async () => completion({ targets: [target] })));
    const result = await PM.aiAdaptive.analyzeErrors(SUMMARY);
    expect(result.ok).toBe(false);
    expect(PM.ai._cache).toHaveLength(0);
  });

  it('rejects generated story drift before caching', async () => {
    const drifted = { ...question, story: { ...question.story, purpose: 'An unrelated goal.' } };
    vi.stubGlobal('fetch', vi.fn(async (url, options) => {
      const body = JSON.parse(options.body);
      if (/error analysis/i.test(body.messages[0].content)) return completion({ targets: [target] });
      return completion({ questions: [drifted] });
    }));
    const result = await PM.aiAdaptive.run(SUMMARY, { used: [], codes: [], target: 0.775 });
    expect(result.ok).toBe(false);
    expect(result.rejected).toBe(1);
    expect(PM.ai._cache).toHaveLength(0);
  });

  it('gives adaptive code generation the full solution and test schema', () => {
    const prompt = PM.prompts.adaptiveQuestion(SUMMARY, { ...target, kind: 'code' }, 0.775);
    expect(prompt).toContain('solution (the starter with the blank filled)');
    expect(prompt).toContain('tests:[{"expect": value}]');
    expect(prompt).toContain('tests:[{"args":[...],"expect": value}]');
  });
});
