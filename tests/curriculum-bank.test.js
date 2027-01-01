import { beforeAll, describe, expect, it, vi } from 'vitest';

beforeAll(async () => {
  vi.stubGlobal('PM', { pick: (items) => items[0] });
  await import('../src/curriculum.js');
  await import('../src/story-data.js');
  await import('../src/question-story.js');
  await import('../src/challenges.js');
  await import('../src/curriculum-bank.js');
});

const NEW_TOPICS = [
  'basics', 'control', 'func', 'module', 'oop',
  'typing', 'file', 'data', 'error', 'iter', 'concurrency'
];

describe('curriculum starter bank', () => {
  it('gives every new topic one gentle set of all three kinds', () => {
    NEW_TOPICS.forEach((topic) => {
      const pool = PM.challenges[topic] && PM.challenges[topic].novice;
      expect(pool, topic).toBeTruthy();
      expect(pool.map((q) => q.kind).sort()).toEqual(['code', 'fill', 'mc']);
      pool.forEach((q) => {
        expect(q.topic).toBe(topic);
        expect(q.tier).toBe('novice');
        expect(q.id).toMatch(new RegExp('^' + topic + '-'));
      });
    });
  });

  it('indexes every starter question by id', () => {
    NEW_TOPICS.forEach((topic) => {
      PM.challenges[topic].novice.forEach((q) => {
        expect(PM.challenges.byId[q.id]).toBe(q);
      });
    });
  });

  it('returns a starter question for a later tier by falling back to novice', () => {
    const q = PM.challenges.get('typing', 'adept', 'mc', []);
    expect(q.topic).toBe('typing');
    expect(q.kind).toBe('mc');
  });
});
