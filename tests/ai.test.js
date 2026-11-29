import { beforeAll, describe, expect, it, vi } from 'vitest';

beforeAll(async () => {
  vi.stubGlobal('PM', { pick: (items) => items[0] });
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
    PM.ai._ingest([q], { topic: 'int', tier: 'novice', used: [], codes: [] });
    expect(PM.ai._cache.length).toBe(1);
    PM.ai._ingest([{ ...q, topic: 'str', prompt: 'A different prompt' }],
      { topic: 'int', tier: 'novice', used: [], codes: [] });
    expect(PM.ai._cache.length).toBe(1);
    PM.ai._cache.length = 0;
  });
  it('can select a question that was just cached for a live battle', () => {
    const q = {
      kind: 'mc', topic: 'str', tier: 'novice', prompt: 'What is len("abc")?',
      code: 'print(len("abc"))', options: ['3', '4', '2', '1'], answer: 0,
      explain: 'len counts the characters.'
    };
    PM.ai._cache.length = 0;
    PM.ai._ingest([q], { topic: 'str', tier: 'novice', kind: 'mc', used: [], codes: [] });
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
