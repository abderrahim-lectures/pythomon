import { test, expect } from '@playwright/test';

test('the debrief screen stores a free-text next step', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(String(error)));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });

  await page.goto('/?debug=debrief');
  await page.waitForFunction(() => window.PM && PM.debrief.active);
  await page.screenshot({ path: 'test-results/debrief-empty.png', fullPage: true });

  await page.evaluate(() => {
    const field = document.querySelector('#debrief-input');
    field.value = 'I will review slicing and retry one fill question.';
    field.dispatchEvent(new Event('input', { bubbles: true }));
  });
  await page.keyboard.press('Enter');
  await page.waitForFunction(() => !PM.debrief.active);

  const saved = await page.evaluate(() => PM.state.debriefs);
  expect(saved).toHaveLength(1);
  expect(saved[0].badge).toBe('bitford');
  expect(saved[0].note).toBe('I will review slicing and retry one fill question.');
  expect(errors).toEqual([]);
});
