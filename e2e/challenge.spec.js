import { test, expect } from '@playwright/test';

async function answerCurrent(page) {
  await page.waitForFunction(() => window.PM && PM.pc.active);
  const info = await page.evaluate(() => PM.pc.inspect());
  const before = await page.evaluate(() => PM.challengeInfo().index);
  for (let i = 0; i < info.answerShown; i++) {
    await page.keyboard.press('ArrowDown');
    await page.waitForTimeout(30);
  }
  await page.keyboard.press('Enter');
  await page.waitForFunction(() => PM.pc.inspect() && PM.pc.inspect().phase === 'feedback');
  await page.keyboard.press('Escape');
  await page.waitForFunction((n) => {
    const c = PM.challengeInfo();
    return c && (c.done || c.index > n);
  }, before);
  return info.id;
}

test('a seeded challenge replays the same questions and reaches a result', async ({ page }) => {
  await page.goto('/?challenge=1&topic=int&tier=novice&kind=mc&n=2&seed=42');
  await page.waitForFunction(() => window.PM && PM.challengeInfo && PM.challengeInfo());
  const info = await page.evaluate(() => PM.challengeInfo());
  expect(info.total).toBe(2);
  expect(info.seed).toBe(42);

  const first = await answerCurrent(page);
  const second = await answerCurrent(page);
  expect(first).not.toBe(second);

  await page.waitForFunction(() => PM.challengeInfo() && PM.challengeInfo().done);
  const done = await page.evaluate(() => PM.challengeInfo());
  expect(done.done).toBe(true);
  expect(done.correct).toBe(2);
  await page.screenshot({ path: 'test-results/challenge-result.png', fullPage: true });
  await page.keyboard.press('Enter');
  await page.waitForFunction(() => PM.challengeInfo() === null);
});

test('a hotseat duel alternates players and scores each', async ({ page }) => {
  await page.goto('/?challenge=1&players=2&topic=int&tier=novice&kind=mc&n=2&seed=42');
  await page.waitForFunction(() => window.PM && PM.challengeInfo && PM.challengeInfo());
  const start = await page.evaluate(() => PM.challengeInfo());
  expect(start.players).toBe(2);
  expect(start.scores).toEqual([0, 0]);

  await answerCurrent(page);
  await answerCurrent(page);
  await page.waitForFunction(() => PM.challengeInfo() && PM.challengeInfo().done);
  const done = await page.evaluate(() => PM.challengeInfo());
  expect(done.scores).toEqual([1, 1]);
  expect(done.correct).toBe(2);
  await page.screenshot({ path: 'test-results/duel-result.png', fullPage: true });
});

test('the same seed starts the same challenge question', async ({ browser }) => {
  const one = await browser.newPage();
  const two = await browser.newPage();
  await one.goto('/?challenge=1&topic=str&tier=novice&kind=fill&n=1&seed=7');
  await two.goto('/?challenge=1&topic=str&tier=novice&kind=fill&n=1&seed=7');
  await one.waitForFunction(() => window.PM && PM.pc.active);
  await two.waitForFunction(() => window.PM && PM.pc.active);
  const a = await one.evaluate(() => PM.pc.inspect().id);
  const b = await two.evaluate(() => PM.pc.inspect().id);
  expect(a).toBe(b);
  await one.close();
  await two.close();
});
