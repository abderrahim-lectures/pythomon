import { test, expect } from '@playwright/test';

test('title screen boots with the friendly mascot', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(String(error)));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });

  await page.goto('/');
  await page.waitForFunction(() => window.PM && typeof PM.art.titleSnake === 'function');
  await page.waitForTimeout(400);
  await expect(page.locator('#boot-loader')).toBeHidden();
  await page.screenshot({ path: 'test-results/title-mascot.png', fullPage: true });
  expect(errors).toEqual([]);
});
