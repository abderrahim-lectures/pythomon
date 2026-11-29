import { test, expect } from '@playwright/test';

async function advanceToMenu(page) {
  for (let i = 0; i < 20; i++) {
    const state = await page.evaluate(() => PM.versus.info && PM.versus.info());
    if (state && state.menu === 'action' && await page.evaluate(() => !!PM.ui.menu)) return;
    await page.keyboard.press('Enter');
    await page.waitForTimeout(120);
  }
  throw new Error('versus menu did not open');
}

test('versus mode has two parties and labels player 1 and player 2 turns', async ({ page }) => {
  await page.goto('/?debug=versus');
  await page.waitForFunction(() => window.PM && PM.versus.info && PM.versus.info());
  const start = await page.evaluate(() => PM.versus.info());
  expect(start.p1.party).toHaveLength(3);
  expect(start.p2.party).toHaveLength(3);
  expect(start.turn).toBe(0);

  await advanceToMenu(page);
  await page.keyboard.press('Enter'); // FIGHT
  await page.waitForFunction(() => PM.versus.info().menu === 'move');
  await page.keyboard.press('Enter'); // TAP
  await page.waitForFunction(() => PM.pc.active);
  expect(await page.evaluate(() => PM.pc.inspect().title)).toContain('P1');
  await page.screenshot({ path: 'test-results/versus.png', fullPage: true });

  // Cancel the question: the same player keeps the turn.
  await page.keyboard.press('Escape');
  await page.waitForFunction(() => !PM.pc.active);
  await advanceToMenu(page);
  expect(await page.evaluate(() => PM.versus.info().turn)).toBe(0);

  // Forfeit: player 2 wins and the versus state closes.
  await page.keyboard.press('ArrowDown');
  await page.waitForTimeout(120);
  await page.keyboard.press('ArrowDown');
  await page.waitForTimeout(120);
  await page.keyboard.press('Enter');
  for (let i = 0; i < 10; i++) {
    if (await page.evaluate(() => PM.versus.info() === null)) break;
    await page.keyboard.press('Enter');
    await page.waitForTimeout(150);
  }
  await page.waitForFunction(() => PM.versus.info() === null);
});
