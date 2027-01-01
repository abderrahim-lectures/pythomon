import { test, expect } from '@playwright/test';

test('the skill tree lists all 54 skills and starts a drill', async ({ page }) => {
  await page.goto('/?debug=codex');
  await page.waitForSelector('#codex-root .codex-panel');
  await page.getByRole('tab', { name: 'SKILLS' }).click();
  await expect(page.locator('.codex-item')).toHaveCount(54);
  await expect(page.locator('.codex-h1')).toHaveText('Values and print');
  await expect(page.locator('.codex-practice')).toHaveText('START DRILL');

  await page.locator('.codex-practice').click();
  await page.waitForFunction(() => window.PM && PM.pc.active);
  expect(await page.evaluate(() => PM.pc.inspect().kind)).toBe('mc');
  expect(await page.evaluate(() => PM.pc.inspect().story)).toEqual({
    chapterId: 'ch1',
    context: 'The Day the Numbers Stopped · VERDANT VALE',
    purpose: 'Tell a number from text and print both.',
    lessonId: '1.1'
  });
  await page.keyboard.press('Escape');
});

test('Codex fallback selection uses the selected question topic', async ({ page }) => {
  await page.goto('/?debug=world&map=verdant&x=9&y=9');
  await page.waitForFunction(() => window.PM && PM.state && PM.codex);
  const result = await page.evaluate(async () => {
    PM.state.battleSeen = PM.challenges.int.novice.map((question) => question.id);
    PM.state.mastery.int = { rating: 1500 };
    PM.state.mastery.bool = { rating: 800 };
    const topics = [];
    const choose = PM.mastery.choose;
    PM.mastery.choose = function (list, topic) {
      topics.push(topic);
      return choose(list, topic);
    };
    let opened = null;
    PM.pc.open = async function (question) { opened = question; return null; };
    await PM.codex.practise('2.1');
    return { opened, topics };
  });
  expect(result.opened.topic).toBe('bool');
  expect(result.topics).toEqual(['bool']);
});

test('the Codex shows all 54 lessons and opens one practice at a time', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(String(error)));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });

  await page.goto('/?debug=codex');
  await page.waitForSelector('#codex-root .codex-panel');

  await expect(page.locator('.codex-item')).toHaveCount(54);
  await expect(page.locator('.codex-h1')).toHaveText('Values and print');
  await expect(page.locator('.codex-practice')).toBeEnabled();
  await page.screenshot({ path: 'test-results/codex.png', fullPage: true });

  // The long story is in the same reader.
  await page.getByRole('tab', { name: 'STORY' }).click();
  await expect(page.locator('.codex-h1')).toHaveText('The Last Clean Morning');
  await expect(page.locator('.codex-story-p').first()).toContainText('Ada wrote a loop');
  await page.locator('.codex-item').filter({ hasText: 'The Day the Numbers Stopped' }).click();
  await expect(page.locator('.codex-h1')).toHaveText('The Day the Numbers Stopped');
  await page.getByRole('tab', { name: 'LESSONS' }).click();

  // The second lesson is readable, but its practice waits for lesson 1.
  await page.locator('.codex-item').nth(1).click();
  await expect(page.locator('.codex-h1')).toHaveText('Variables are names');
  await expect(page.locator('.codex-practice')).toBeDisabled();
  await expect(page.locator('.codex-practice')).toHaveText('FINISH THE PREVIOUS LESSON');

  // Back to lesson 1, practise it, and answer the multiple choice question.
  await page.locator('.codex-item').first().click();
  await page.locator('.codex-practice').click();
  await page.waitForFunction(() => window.PM && PM.pc.active);
  const info = await page.evaluate(() => PM.pc.inspect());
  expect(info.kind).toBe('mc');
  expect(info.id).toBe('basics-n1');

  for (let i = 0; i < info.answerShown; i++) {
    await page.keyboard.press('ArrowDown');
    await page.waitForTimeout(40);
  }
  await page.keyboard.press('Enter');
  await page.waitForFunction(() => PM.pc.inspect() && PM.pc.inspect().phase === 'feedback');
  await page.keyboard.press('Escape');
  await page.waitForFunction(() => !PM.pc.active);

  const done = await page.evaluate(() => PM.state.codexDone);
  expect(done).toContain('1.1');
  expect(errors).toEqual([]);
});
