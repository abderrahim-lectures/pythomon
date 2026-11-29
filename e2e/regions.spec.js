import { test, expect } from '@playwright/test';

test('the nine underlayer regions are wired to leaders, badges and scripts', async ({ page }) => {
  await page.goto('/?debug=world&map=fen&x=9&y=1');
  await page.waitForFunction(() => window.PM && PM.world && PM.world.ready);

  const info = await page.evaluate(() => {
    const regions = PM.regions || [];
    const gyms = {};
    const missing = [];
    regions.forEach((id) => {
      const map = PM.data.MAPS[id];
      if (!map) { missing.push(id); return; }
      const gym = (map.warps || []).find((w) => w.gym);
      gyms[id] = gym ? gym.gym : null;
      if (gym && !PM.data.trainers[gym.gym]) missing.push(gym.gym);
    });
    return {
      regions,
      gyms,
      missing,
      badges: Object.keys(PM.data.BADGES || {}).length,
      gate: typeof PM.scripts.underlayer_gate
    };
  });

  expect(info.regions).toHaveLength(9);
  expect(info.missing).toEqual([]);
  expect(info.badges).toBe(17);
  expect(info.gate).toBe('function');
  expect(info.gyms).toEqual({
    fen: 'defn', classcliffs: 'classia', protocolpeak: 'magic',
    typetower: 'typha', fileforest: 'keeperio', regexreef: 'regxa',
    queryquarry: 'query', threadtown: 'locksley', asyncabyss: 'await'
  });
});

test('a new-region gym battle uses its curriculum topic', async ({ page }) => {
  await page.goto('/?debug=world&map=fen&x=9&y=1');
  await page.waitForFunction(() => window.PM && PM.world && PM.world.ready);
  await page.evaluate(() => {
    PM.state.party = [PM.makeMon('biginti', 45)];
    PM.battle('trainer', 'defn');
  });
  await page.waitForFunction(() => window.PM && PM.battleActive());
  const info = await page.evaluate(() => PM.battleInfo());
  expect(info.topic).toBe('func');
  await page.keyboard.press('Escape');
});

test('the Underlayer gate opens after Null and badge 9 opens the next region', async ({ page }) => {
  await page.goto('/?debug=world&map=corecity&x=6&y=13');
  await page.waitForFunction(() => window.PM && PM.world && PM.world.ready);
  await page.evaluate(async () => {
    PM.state.flags.beat_null = true;
    await PM.scripts.underlayer_gate();
  });
  await page.waitForFunction(() => PM.world.mapId === 'fen');

  await page.evaluate(() => {
    for (let i = 1; i <= 9; i++) PM.state.flags['badge' + i] = true;
    PM.warp('fen', 9, 1, 'up');
  });
  await page.waitForFunction(() => PM.world.mapId === 'fen');
  await page.waitForFunction(() => !PM.world.busy);
  await page.keyboard.down('ArrowUp');
  await page.waitForTimeout(300);
  await page.keyboard.up('ArrowUp');
  await page.waitForTimeout(900);
  expect(await page.evaluate(() => PM.world.mapId)).toBe('classcliffs');
});
