import { beforeAll, describe, expect, it, vi } from 'vitest';

beforeAll(async () => {
  vi.stubGlobal('PM', {});
  await import('../src/story-data.js');
});

describe('story data', () => {
  it('has a prologue, eighteen chapters and an epilogue', () => {
    const chapters = PM.story.chapters;
    expect(chapters).toHaveLength(20);
    expect(chapters[0].id).toBe('prologue');
    expect(chapters[19].id).toBe('epilogue');
    for (let i = 1; i <= 18; i++) {
      expect(chapters[i].id).toBe('ch' + i);
      expect(chapters[i].number).toBe(i);
    }
  });

  it('gives every chapter a title, an act and readable body text', () => {
    PM.story.chapters.forEach((chapter) => {
      expect(chapter.title.length).toBeGreaterThan(2);
      expect(chapter.act.length).toBeGreaterThan(2);
      expect(chapter.body.length).toBeGreaterThan(2);
      expect(chapter.body.join(' ').length).toBeGreaterThan(200);
    });
  });
});
