import { beforeAll, describe, expect, it, vi } from 'vitest';

let spoken = [];

beforeAll(async () => {
  vi.stubGlobal('document', { baseURI: 'http://localhost/' });
  vi.stubGlobal('PM', {
    rect() {}, text() {}, textCenter() {}, box() {}, cursor() {}, triangle() {},
    clamp: (v, a, b) => (v < a ? a : v > b ? b : v),
    noise: () => 0
  });
  await import('../src/art.js');
  await import('../src/data.js');
  PM.say = async (lines) => { spoken = spoken.concat(lines); };
  PM.battle = async () => 'win';
  PM.flag = (k) => k === 'starter';
  PM.setFlag = () => {};
  PM.give = () => {};
  PM.healParty = () => {};
  PM.audio = { win() {} };
  PM.world = { gym: null, removeNpc() {} };
  PM.warp = () => {};
  PM.fadeOut = async () => {};
  PM.fadeIn = async () => {};
});

function linesFor(value) {
  return Array.isArray(value) ? value : [value];
}

const CASES = [
  ['rex_route', 'rex1'],
  ['rex_bool', 'rex2'],
  ['rex_stack', 'rex3'],
  ['rex_core', 'rex4'],
  ['grunt1', 'grunt1'],
  ['grunt2', 'grunt2'],
  ['grunt3', 'grunt3'],
  ['grunt4', 'grunt4'],
  ['grunt5', 'grunt5'],
  ['null', 'null']
];

describe('trainer dialogue', () => {
  it('does not repeat a trainer intro or win line in a winning battle', async () => {
    for (const [script, trainerId] of CASES) {
      spoken = [];
      await PM.scripts[script]();
      const trainer = PM.data.trainers[trainerId];
      for (const line of linesFor(trainer.intro).concat(linesFor(trainer.win))) {
        expect(spoken, `${script} repeats ${line}`).not.toContain(line);
      }
    }
  });

  it('does not repeat the gym leader intro or win line', async () => {
    spoken = [];
    PM.world.gym = { leader: 'bitford' };
    await PM.scripts.gym_leader();
    const trainer = PM.data.trainers.bitford;
    for (const line of linesFor(trainer.intro).concat(linesFor(trainer.win))) {
      expect(spoken, `gym_leader repeats ${line}`).not.toContain(line);
    }
  });
});
