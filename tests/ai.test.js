import { beforeAll, describe, expect, it, vi } from 'vitest';

beforeAll(async () => {
  vi.stubGlobal('PM', { pick: (items) => items[0] });
  await import('../src/curriculum.js');
  await import('../src/story-data.js');
  await import('../src/question-story.js');
  await import('../src/prompts.js');
  await import('../src/ai.js');
});

describe('AI question bank', () => {
  it('picks a static bank question without a live endpoint', async () => {
    const q = await PM.ai.get({ topic: 'int', tier: 'novice', kind: 'mc', used: [], codes: [] });
    expect(q).not.toBeNull();
    expect(q.kind).toBe('mc');
    expect(q.source).toBe('bank');
  });

  it('skips seen ids and seen code bodies', async () => {
    const first = await PM.ai.get({ topic: 'int', tier: 'novice', kind: 'mc', used: [], codes: [] });
    const again = await PM.ai.get({
      topic: 'int', tier: 'novice', kind: 'mc', used: [first.id], codes: [first.code]
    });
    expect(again).toBeNull();
  });

  it('reports the bank size even when live generation is off', () => {
    const status = PM.ai.status();
    expect(status.bank).toBeGreaterThan(0);
  });

  it('tests a key with a tiny request and does not save the configuration', async () => {
    const calls = [];
    const original = globalThis.fetch;
    globalThis.fetch = async (url, opts) => {
      calls.push({ url, opts });
      return { ok: true, status: 200, text: async () => '{"choices":[]}' };
    };
    try {
      const result = await PM.ai.test({
        endpoint: 'https://api.example.com/v1',
        key: 'sk-test-key',
        model: 'test-model'
      });
      expect(result.ok).toBe(true);
      expect(result.status).toBe(200);
      expect(calls).toHaveLength(1);
      expect(calls[0].url).toBe('https://api.example.com/v1/chat/completions');
      expect(calls[0].opts.headers.Authorization).toBe('Bearer sk-test-key');
      expect(JSON.parse(calls[0].opts.body).model).toBe('test-model');
      expect(calls[0].opts).toMatchObject({
        cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer', redirect: 'error'
      });
      expect(PM.ai.current().endpoint).not.toBe('https://api.example.com/v1');
      expect(PM.ai.current().model).not.toBe('test-model');
    } finally {
      globalThis.fetch = original;
    }
  });

  it('refuses to test a non-local endpoint with no key', async () => {
    const result = await PM.ai.test({ endpoint: 'https://api.example.com/v1', key: '' });
    expect(result.ok).toBe(false);
    expect(result.error).toMatch(/No key/);
  });
});
  it('accepts a prefetched batch that names no kind, and still filters topic', async () => {
    const q = {
      kind: 'mc', topic: 'int', tier: 'novice', prompt: 'What is 2 + 2?',
      code: 'print(2 + 2)', options: ['4', '3', '5', '6'], answer: 0,
      explain: 'Two plus two is four.'
    };
    PM.ai._cache.length = 0;
    // battle.js prefetches with { topic, tier, used, codes } and no kind
    PM.ai._ingest([PM.questionStory.bind(q)], { topic: 'int', tier: 'novice', used: [], codes: [] });
    expect(PM.ai._cache.length).toBe(1);
    PM.ai._ingest([PM.questionStory.bind({ ...q, topic: 'str', prompt: 'A different prompt' })],
      { topic: 'int', tier: 'novice', used: [], codes: [] });
    expect(PM.ai._cache.length).toBe(1);
    PM.ai._cache.length = 0;
  });
  it('aligns the ordinary generation prompt with strict validation', () => {
    const prompt = PM.prompts.questionBatch({ topic: 'int', tier: 'novice', target: 0.775, used: [], codes: [] });
    expect(prompt).toContain('4 distinct short strings');
    expect(prompt).toContain('prompt ending "output is VALUE"');
  });

  it('can select a question that was just cached for a live battle', () => {
    const q = {
      kind: 'mc', topic: 'str', tier: 'novice', prompt: 'What is len("abc")?',
      code: 'print(len("abc"))', options: ['3', '4', '2', '1'], answer: 0,
      explain: 'len counts the characters.'
    };
    PM.ai._cache.length = 0;
    PM.ai._ingest([PM.questionStory.bind(q)], { topic: 'str', tier: 'novice', kind: 'mc', used: [], codes: [] });
    expect(PM.ai._cache.length).toBe(1);
    const picked = PM.ai.pick({ topic: 'str', tier: 'novice', kind: 'mc', used: [], codes: [] });
    expect(picked).not.toBeNull();
    expect(picked.prompt).toBe(q.prompt);
    // a code the player has already seen still excludes a matching question
    expect(PM.ai.pick({
      topic: 'str', tier: 'novice', kind: 'mc', used: [], codes: ['print(len("abc"))']
    })).toBeNull();
    PM.ai._cache.length = 0;
  });

  it('does not reuse an AI question from another story chapter', () => {
    const q = PM.questionStory.bind({
      kind: 'mc', topic: 'int', tier: 'novice', prompt: 'What is 2 + 2?',
      code: 'print(2 + 2)', options: ['4', '3', '5', '6'], answer: 0,
      explain: 'Two plus two is four.', source: 'ai'
    });
    PM.ai._cache = [q];
    const picked = PM.ai.pick({ topic: 'int', tier: 'novice', kind: 'mc', chapterId: 'ch5', used: [], codes: [] });
    expect(picked).not.toBe(q);
    expect(picked.source).toBe('bank');
    PM.ai._cache = [];
  });

  it('keeps every kind when a cold get starts a mixed live batch', async () => {
    const questions = [
      { kind: 'mc', topic: 'int', tier: 'novice', prompt: 'What is 2 + 2?', code: 'print(2 + 2)', options: ['4', '3', '5', '6'], answer: 0, explain: 'Addition.' },
      { kind: 'fill', topic: 'int', tier: 'novice', prompt: 'Fill so the output is 4', code: 'print(____)', accept: ['2 + 2'], explain: 'Addition.' },
      { kind: 'code', topic: 'int', tier: 'novice', prompt: 'Set result.', starter: 'result = ____', solution: 'result = 4', mode: 'expr', tests: [{ expect: 4 }], explain: 'Assignment.' }
    ].map((q) => ({ ...q, topic: 'str', tier: 'apprentice' })).map((q) => PM.questionStory.bind(q));
    PM.ai.configure({ endpoint: 'https://api.example.com/v1', key: 'sk-test-key', model: 'model-a', models: ['model-a'] });
    PM.ai._cache = [];
    PM.ai._batch = null;
    PM.ai._cooldown = 0;
    const original = globalThis.fetch;
    globalThis.fetch = async () => ({
      ok: true, status: 200,
      json: async () => ({ choices: [{ message: { content: JSON.stringify({ questions }) } }] })
    });
    try {
      const picked = await PM.ai.get({ topic: 'str', tier: 'apprentice', kind: 'mc', used: [], codes: [] });
      expect(picked.kind).toBe('mc');
      expect(PM.ai._cache.map((q) => q.kind).sort()).toEqual(['code', 'fill', 'mc']);
    } finally {
      globalThis.fetch = original;
      PM.ai.reset();
    }
  });

  it('refuses cleartext remote ordinary AI requests before fetch', async () => {
    PM.ai.configure({ endpoint: 'http://example.com/v1', key: 'sk-test-key', model: 'model-a' });
    const original = globalThis.fetch;
    const calls = [];
    globalThis.fetch = async (...args) => { calls.push(args); throw new Error('unexpected fetch'); };
    try {
      expect(PM.ai.status().enabled).toBe(false);
      expect((await PM.ai.test({ endpoint: 'http://example.com/v1', key: 'sk-test-key' })).ok).toBe(false);
      await PM.ai.prefetch({ topic: 'int', tier: 'novice', used: [], codes: [] });
      expect(calls).toHaveLength(0);
    } finally {
      globalThis.fetch = original;
      PM.ai.reset();
    }
  });
