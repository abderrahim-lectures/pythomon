import { test, expect } from '@playwright/test';

async function advanceToMenu(page) {
  for (let i = 0; i < 30; i++) {
    const info = await page.evaluate(() => ({
      menu: !!(window.PM && PM.ui.menu),
      move: !!(window.PM && PM.battleInfo && PM.battleInfo() && PM.battleInfo().moveMenu),
      pc: !!(window.PM && PM.pc.active),
      box: !!(window.PM && PM.ui.box)
    }));
    if (info.menu && !info.move) return;
    if (info.pc || info.move) {
      await page.keyboard.press('Escape');
      await page.waitForTimeout(120);
      continue;
    }
    if (info.box) {
      await page.keyboard.press('Enter');
      await page.waitForTimeout(120);
      continue;
    }
    await page.waitForTimeout(150);
  }
  throw new Error('battle menu did not open');
}

test('co-op hotseat labels the active player and alternates turns', async ({ page }) => {
  await page.goto('/?debug=battle&hotseat=1&sp=striggle&lv=5&plv=30');
  await advanceToMenu(page);
  await page.keyboard.press('Enter'); // FIGHT
  await page.waitForFunction(() => window.PM && PM.ui.menu && PM.battleInfo().moveMenu);
  await page.waitForTimeout(100);
  await page.keyboard.press('Enter'); // TAP
  await page.waitForFunction(() => window.PM && PM.pc.active);
  expect(await page.evaluate(() => PM.pc.inspect().title)).toBe('PLAYER 1');

  // Answer wrongly so the enemy survives and the battle continues.
  const info = await page.evaluate(() => PM.pc.inspect());
  const wrong = (info.answerShown + 1) % 4;
  for (let i = 0; i < wrong; i++) {
    await page.keyboard.press('ArrowDown');
    await page.waitForTimeout(30);
  }
  await page.keyboard.press('Enter');
  await page.waitForFunction(() => PM.pc.inspect() && PM.pc.inspect().phase === 'feedback');
  await page.keyboard.press('Escape');
  await page.waitForFunction(() => !PM.pc.active);
  const turns = await page.evaluate(() => PM.research.snapshot().events.filter(
    (event) => event.context.category === 'collaboration' && event.verb.id === 'turn-completed'));
  expect(turns).toHaveLength(1);
  expect(turns[0].result.extensions.mode).toBe('co-op-hotseat');

  // Fight again; the next question is player 2's.
  await advanceToMenu(page);
  await page.keyboard.press('Enter');
  await page.waitForFunction(() => window.PM && PM.ui.menu && PM.battleInfo().moveMenu);
  await page.waitForTimeout(100);
  await page.keyboard.press('Enter');
  await page.waitForFunction(() => window.PM && PM.pc.active);
  expect(await page.evaluate(() => PM.pc.inspect().title)).toBe('PLAYER 2');
  expect(await page.evaluate(() => PM.battleInfo().turn)).toBe(1);
});
