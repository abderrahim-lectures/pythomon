import { test, expect } from '@playwright/test';

async function openMoves(page, badges) {
  await page.goto('/?debug=battle&plv=30&badges=' + badges);
  for (let i = 0; i < 20; i++) {
    if (await page.evaluate(() => !!(window.PM && PM.ui.menu))) break;
    await page.keyboard.press('Enter');
    await page.waitForTimeout(120);
  }
  await page.keyboard.press('Enter'); // FIGHT
  await page.waitForFunction(() => window.PM && PM.ui.menu && PM.battleInfo().moveMenu);
  return page.evaluate(() => PM.ui.menu.options);
}

test('both sides open the same attacks as the badges arrive', async ({ page }) => {
  expect(await openMoves(page, 0)).toEqual(['TAP']);
  expect(await openMoves(page, 2)).toEqual(['TAP', 'PUSH']);
  expect(await openMoves(page, 5)).toEqual(['TAP', 'PUSH', 'BREAK']);
});
