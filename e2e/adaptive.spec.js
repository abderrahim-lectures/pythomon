import { test, expect } from '@playwright/test';

test('answering a question records one mastery event', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(String(error)));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });

  await page.goto('/?debug=pc&id=int-n1');
  await page.waitForFunction(() => window.PM && PM.pc.active);
  const info = await page.evaluate(() => PM.pc.inspect());
  expect(info.kind).toBe('mc');
  expect(info.answerShown).toBeGreaterThanOrEqual(0);

  for (let i = 0; i < info.answerShown; i++) {
    await page.keyboard.press('ArrowDown');
    await page.waitForTimeout(40);
  }
  await page.keyboard.press('Enter');
  await page.waitForFunction(() => PM.pc.inspect() && PM.pc.inspect().phase === 'feedback');
  await page.keyboard.press('Escape');
  await page.waitForFunction(() => !PM.pc.active);

  const out = await page.evaluate(() => ({
    log: PM.state.answerLog,
    mastery: PM.state.mastery.int
  }));
  expect(out.log).toHaveLength(1);
  expect(out.log[0].topic).toBe('int');
  expect(out.log[0].kind).toBe('mc');
  expect(out.log[0].attempts).toBe(1);
  expect(out.mastery.answered).toBe(1);
  expect(errors).toEqual([]);
});

test('the mastery screen opens from the pause menu and closes with A', async ({ page }) => {
  await page.goto('/?debug=pause');
  await page.waitForFunction(() => window.PM && PM.ui.menu);
  // PYTHON, MASTERY, TEACHER, PARTY, BAG, SAVE, EXPORT, AI KEY, EXIT
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  await page.waitForFunction(() => PM.progressActive && PM.progressActive());
  await page.screenshot({ path: 'test-results/progress.png', fullPage: true });
  await page.keyboard.press('Enter');
  await page.waitForFunction(() => !PM.progressActive());
});

test('the teacher screen opens from the pause menu and closes with A', async ({ page }) => {
  await page.goto('/?debug=pause');
  await page.waitForFunction(() => window.PM && PM.ui.menu);
  // PYTHON, SKILLS, TEACH, PARTY, BAG, SAVE, EXPORT, AI KEY, CODEX, EXIT
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  await page.waitForFunction(() => PM.teacherActive && PM.teacherActive());
  await page.screenshot({ path: 'test-results/teacher.png', fullPage: true });
  await page.keyboard.press('Enter');
  await page.waitForFunction(() => !PM.teacherActive());
});

test('rapid repeated menu keys within one frame all reach the menu', async ({ page }) => {
  await page.goto('/?debug=pause');
  await page.waitForFunction(() => window.PM && PM.ui.menu);
  await page.evaluate(() => {
    ['ArrowDown', 'ArrowDown', 'Enter'].forEach(function (code) {
      window.dispatchEvent(new KeyboardEvent('keydown', { code: code, bubbles: true }));
      window.dispatchEvent(new KeyboardEvent('keyup', { code: code, bubbles: true }));
    });
  });
  await page.waitForFunction(() => PM.teacherActive && PM.teacherActive());
});

