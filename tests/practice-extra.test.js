import { beforeAll, describe, expect, it, vi } from 'vitest';

beforeAll(async () => {
  vi.stubGlobal('PM', { pick: (items) => items[0] });
  await import('../src/curriculum.js');
  await import('../src/story-data.js');
  await import('../src/question-story.js');
  await import('../src/challenges.js');
  await import('../src/curriculum-bank.js');
  await import('../src/practice-extra.js');
});

const TOPICS = ['basics', 'control', 'func', 'module', 'oop', 'typing', 'file', 'data', 'error', 'iter', 'concurrency'];

describe('expanded practice bank', () => {
  it('adds an apprentice and an adept set to every curriculum topic', () => {
    TOPICS.forEach((topic) => {
      for (const tier of ['apprentice', 'adept']) {
        const pool = PM.challenges[topic][tier];
        expect(pool, topic + ' ' + tier).toHaveLength(3);
        expect(pool.map((q) => q.kind).sort()).toEqual(['code', 'fill', 'mc']);
        pool.forEach((q) => {
          expect(q.topic).toBe(topic);
          expect(q.tier).toBe(tier);
        });
      }
    });
  });

  it('indexes every extra question by id', () => {
    TOPICS.forEach((topic) => {
      ['apprentice', 'adept'].forEach((tier) => {
        PM.challenges[topic][tier].forEach((q) => {
          expect(PM.challenges.byId[q.id], q.id).toBe(q);
        });
      });
    });
  });

  it('keeps the novice set from the starter bank', () => {
    TOPICS.forEach((topic) => {
      expect(PM.challenges[topic].novice).toHaveLength(3);
    });
  });
});
