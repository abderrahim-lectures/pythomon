import { beforeAll, describe, expect, it, vi } from 'vitest';

beforeAll(async () => {
  vi.stubGlobal('PM', { pick: (items) => items[0] });
  await import('../src/curriculum.js');
  await import('../src/story-data.js');
  await import('../src/question-story.js');
  await import('../src/challenges.js');
  await import('../src/curriculum-bank.js');
  await import('../src/practice-extra.js');
  PM.data = { MAPS: { byteburg: { warps: [{ gym: 'bitford' }] } } };
});

describe('story question contracts', () => {
  it('binds every bank question to a trusted chapter and learning purpose', () => {
    const questions = Object.values(PM.challenges.byId);
    expect(questions.length).toBeGreaterThan(80);
    for (const question of questions) {
      expect(PM.questionStory.isBound(question), question.id).toBe(true);
      expect(question.story.chapterId).toMatch(/^ch\d+$/);
      expect(question.story.context.trim().length).toBeGreaterThan(0);
      expect(question.story.purpose.trim().length).toBeGreaterThan(0);
    }
  });

  it('uses the exact lesson outcome for Codex practice', () => {
    const lesson = PM.curriculum.lesson('2.2');
    const bound = PM.questionStory.bind({ topic: 'int', tier: 'novice' }, { lessonId: lesson.id });
    expect(bound.story).toEqual({
      chapterId: 'ch2',
      context: 'The Counting House · BYTEBURG',
      purpose: lesson.can,
      lessonId: '2.2'
    });
  });

  it('uses the trainer map for battle context', () => {
    const story = PM.questionStory.contract({ topic: 'int', trainerId: 'bitford' });
    expect(story.chapterId).toBe('ch2');
    expect(story.context).toBe('The Counting House · BYTEBURG');
  });

  it('accepts an exact AI contract and rejects missing or changed purposes', () => {
    const raw = PM.questionStory.bind({ id: 'ai-story', topic: 'int', tier: 'novice' });
    const context = { topic: 'int', tier: 'novice', kind: 'mc' };
    expect(PM.questionStory.accept(raw, raw, context)).not.toBeNull();
    expect(PM.questionStory.accept({ ...raw, story: null }, raw, context)).toBeNull();
    expect(PM.questionStory.accept({
      ...raw, story: { ...raw.story, purpose: 'An unrelated goal.' }
    }, raw, context)).toBeNull();
  });

  it('ignores stale maps and gym state for adaptive targets', () => {
    PM.world = { mapId: 'byteburg', gym: { leader: 'bitford' } };
    PM.battleInfo = () => null;
    const story = PM.questionStory.contract(PM.questionStory.current('dict'));
    expect(story.chapterId).toBe('ch6');
    expect(story.purpose).toContain('Store and read a value by key');
    PM.battleInfo = () => ({ topic: 'dict', chapterId: 'ch6' });
    expect(PM.questionStory.current('dict').chapterId).toBe('ch6');
  });

  it('keeps topic purpose during mixed encounters and refuses AI relabelling', () => {
    const story = PM.questionStory.contract({ topic: 'str', chapterId: 'ch5' });
    expect(story.purpose).toContain('Take one character, a range, or a reversed string.');
    const ai = PM.questionStory.bind({ source: 'ai', topic: 'int', tier: 'novice' });
    expect(PM.questionStory.bind(ai, { chapterId: 'ch5' })).toBeNull();
  });

  it('puts the same trusted contract in ordinary and adaptive prompts', async () => {
    await import('../src/prompts.js');
    const context = { topic: 'int', tier: 'novice', target: 0.775, used: [], codes: [] };
    const story = PM.questionStory.contract(context);
    expect(PM.prompts.questionBatch(context)).toContain(JSON.stringify(story));
    expect(PM.prompts.adaptiveQuestion('{}', {
      topic: 'int', tier: 'novice', kind: 'mc', priority: 0.8
    }, 0.775, context)).toContain(JSON.stringify(story));
  });
});
