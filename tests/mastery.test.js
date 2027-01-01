import { beforeAll, describe, expect, it, vi } from 'vitest';

beforeAll(async () => {
  vi.stubGlobal('PM', {
    state: { tier: 'novice', mastery: {}, answerLog: [], debriefs: [] },
    autosave() {},
    pick: (items) => items[0]
  });
  await import('../src/mastery.js');
});

function reset() {
  PM.state.tier = 'novice';
  PM.state.mastery = {};
  PM.state.masteryMode = 'elo';
  PM.state.answerLog = [];
  PM.state.debriefs = [];
}

describe('mastery estimates', () => {
  it('predicts a novice question near the target band at the initial rating', () => {
    reset();
    const p = PM.mastery.predict('int', { tier: 'novice', kind: 'mc' });
    expect(p).toBeGreaterThan(0.70);
    expect(p).toBeLessThan(0.85);
  });

  it('raises the topic rating after a correct answer and records one event', () => {
    reset();
    const before = PM.mastery.rating('int');
    const event = PM.mastery.record({
      questionId: 'int-n1', topic: 'int', tier: 'novice', kind: 'mc',
      correct: true, attempts: 1, ms: 1200
    });
    expect(PM.mastery.rating('int')).toBeGreaterThan(before);
    expect(PM.state.answerLog).toHaveLength(1);
    expect(event.correct).toBe(true);
    expect(PM.state.mastery.int.answered).toBe(1);
    expect(PM.state.mastery.int.correct).toBe(1);
  });

  it('lowers the rating after a wrong answer and keeps topics independent', () => {
    reset();
    const before = PM.mastery.rating('str');
    PM.mastery.record({
      questionId: 'str-n1', topic: 'str', tier: 'novice', kind: 'fill',
      correct: false, attempts: 2, ms: 3000
    });
    expect(PM.mastery.rating('str')).toBeLessThan(before);
    expect(PM.mastery.rating('int')).toBe(before);
  });

  it('chooses the candidate closest to the target success rate', () => {
    reset();
    const inBand = { id: 'in', tier: 'novice', kind: 'mc', difficulty: 885 };
    const tooEasy = { id: 'easy', tier: 'novice', kind: 'mc', difficulty: 600 };
    const tooHard = { id: 'hard', tier: 'novice', kind: 'mc', difficulty: 1100 };
    const chosen = PM.mastery.choose([tooHard, tooEasy, inBand], 'int');
    expect(chosen.id).toBe('in');
  });

  it('records the selected question topic after a fallback', () => {
    reset();
    const events = [];
    PM.research = { record(category, verb, data) { events.push({ category, verb, data }); } };
    try {
      const chosen = { id: 'bool-n1', topic: 'bool', tier: 'novice', kind: 'mc', difficulty: 900 };
      PM.mastery.choose([chosen], 'int');
      expect(events).toHaveLength(1);
      expect(events[0].data.extensions.topic).toBe('bool');
    } finally {
      delete PM.research;
    }
  });

  it('switches to BKT and raises its probability after a correct answer', () => {
    reset();
    expect(PM.mastery.mode()).toBe('elo');
    PM.mastery.setMode('bkt');
    expect(PM.mastery.mode()).toBe('bkt');
    const before = PM.mastery.predict('int', { tier: 'novice', kind: 'mc' });
    PM.mastery.record({
      questionId: 'int-n1', topic: 'int', tier: 'novice', kind: 'mc',
      correct: true, attempts: 1, ms: 1000
    });
    const after = PM.mastery.predict('int', { tier: 'novice', kind: 'mc' });
    expect(after).toBeGreaterThan(before);
    expect(PM.state.mastery.int.bkt.pL).toBeGreaterThan(0.3);
    expect(PM.state.masteryMode).toBe('bkt');
  });

  it('drops malformed events and clamps the log', () => {
    reset();
    PM.state = {
      tier: 'novice',
      mastery: { int: { rating: 99999, answered: -2, correct: 4 }, bad: { rating: 1 } },
      answerLog: [
        { questionId: 'ok', topic: 'int', tier: 'novice', kind: 'mc', correct: true, attempts: 99, ms: -5 },
        { questionId: 'bad', topic: 'nope', tier: 'novice', kind: 'mc', correct: true },
        { questionId: 'bad2', topic: 'int', tier: 'nope', kind: 'mc', correct: true }
      ],
      debriefs: 'nope'
    };
    PM.mastery.sanitizeState(PM.state);
    expect(PM.state.mastery.int.rating).toBeLessThanOrEqual(3000);
    expect(PM.state.mastery.int.answered).toBe(0);
    expect(Object.prototype.hasOwnProperty.call(PM.state.mastery, 'bad')).toBe(false);
    expect(PM.state.answerLog).toHaveLength(1);
    expect(PM.state.answerLog[0].attempts).toBe(20);
    expect(PM.state.answerLog[0].ms).toBe(0);
    expect(PM.state.debriefs).toEqual([]);
  });

  it('keeps algorithmic adaptation working when research logging fails', () => {
    reset();
    PM.research = { record() { throw new Error('storage failed'); } };
    try {
      const before = PM.mastery.rating('int');
      expect(() => PM.mastery.record({
        questionId: 'int-n1', topic: 'int', tier: 'novice', kind: 'mc',
        correct: true, attempts: 1, ms: 1000
      })).not.toThrow();
      expect(PM.mastery.rating('int')).toBeGreaterThan(before);
      expect(() => PM.mastery.choose([{ id: 'int-n2', topic: 'int', tier: 'novice', kind: 'mc', difficulty: 900 }], 'int'))
        .not.toThrow();
    } finally {
      delete PM.research;
    }
  });
});
