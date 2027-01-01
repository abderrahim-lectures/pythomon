import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

beforeAll(async () => {
  vi.stubGlobal('PM', { py: { runUntrusted: vi.fn() } });
  await import('../src/validation.js');
});

beforeEach(() => {
  PM.py.runUntrusted.mockReset();
});

describe('generated-question validation', () => {
  it('accepts a multiple-choice question whose code prints the correct option', async () => {
    PM.py.runUntrusted.mockResolvedValue({ ok: true, stdout: '11\n', results: [] });
    const result = await PM.validation.question({
      kind: 'mc', code: 'print(3 + 4 * 2)', options: ['11', '14', '10', '24'], answer: 0
    });
    expect(result.ok).toBe(true);
  });

  it('rejects a multiple-choice question whose code prints another option', async () => {
    PM.py.runUntrusted.mockResolvedValue({ ok: true, stdout: '14\n', results: [] });
    const result = await PM.validation.question({
      kind: 'mc', code: 'print(3 + 4 * 2)', options: ['11', '14', '10', '24'], answer: 0
    });
    expect(result.ok).toBe(false);
  });

  it('accepts a fill question when an accepted answer produces the prompt output', async () => {
    PM.py.runUntrusted.mockResolvedValue({ ok: true, stdout: '32\n', results: [] });
    const result = await PM.validation.question({
      kind: 'fill', prompt: 'Fill the blank so the output is 32.',
      code: 'print(2 ** ____)', accept: ['5']
    });
    expect(result.ok).toBe(true);
  });

  it('rejects a fill question when every accepted answer crashes', async () => {
    PM.py.runUntrusted.mockResolvedValue({ ok: false, error: 'SyntaxError', results: [] });
    const result = await PM.validation.question({
      kind: 'fill', prompt: 'Fill the blank so the output is 32.',
      code: 'print(2 ** ____)', accept: ['5']
    });
    expect(result.ok).toBe(false);
  });

  it('accepts a code question only when every test passes', async () => {
    PM.py.runUntrusted.mockResolvedValueOnce({ ok: true, results: [{ pass: true }, { pass: true }] });
    const good = await PM.validation.question({
      kind: 'code', mode: 'func', starter: 'def double(n):\n    return n * 2',
      fn: 'double', tests: [{ args: [3], expect: 6 }, { args: [0], expect: 0 }]
    });
    expect(good.ok).toBe(true);

    PM.py.runUntrusted.mockResolvedValueOnce({ ok: true, results: [{ pass: true }, { pass: false }] });
    const bad = await PM.validation.question({
      kind: 'code', mode: 'func', starter: 'def double(n):\n    return n',
      fn: 'double', tests: [{ args: [3], expect: 6 }, { args: [0], expect: 0 }]
    });
    expect(bad.ok).toBe(false);
  });

  it('rejects multiple-choice options that are not distinct', async () => {
    PM.py.runUntrusted.mockResolvedValue({ ok: true, stdout: '11\n', results: [] });
    const result = await PM.validation.question({
      kind: 'mc', code: 'print(11)', options: ['11', '11', '10', '24'], answer: 0
    });
    expect(result.ok).toBe(false);
  });

  it('rejects a fill question with no expected output in its prompt', async () => {
    PM.py.runUntrusted.mockResolvedValue({ ok: true, stdout: '32\n', results: [] });
    const result = await PM.validation.question({
      kind: 'fill', prompt: 'Complete the code.', code: 'print(2 ** ____)', accept: ['5']
    });
    expect(result.ok).toBe(false);
  });

  it('rejects a fill question when one accepted answer gives the wrong output', async () => {
    PM.py.runUntrusted.mockImplementation(async (request) => ({
      ok: true,
      stdout: request.code.includes('2 ** 6') ? '64\n' : '32\n',
      results: []
    }));
    const result = await PM.validation.question({
      kind: 'fill', prompt: 'Fill the blank so the output is 32.',
      code: 'print(2 ** ____)', accept: ['5', '6']
    });
    expect(result.ok).toBe(false);
  });

  it('normalises quotes and whitespace before comparing output', () => {
    expect(PM.validation.normalize('  [1,  2]\n')).toBe('[1, 2]');
    expect(PM.validation.normalize('"a"')).toBe("'a'");
  });
});
