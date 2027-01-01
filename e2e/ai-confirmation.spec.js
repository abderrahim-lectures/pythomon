import { test, expect } from '@playwright/test';

const savedConfig = {
  endpoint: 'https://api.example.com/v1',
  key: 'sk-test-key',
  model: 'model-a',
  models: ['model-a', 'model-b']
};

test('a saved key requires I UNDERSTAND before game startup and AI requests', async ({ page }) => {
  const calls = [];
  await page.addInitScript((config) => {
    localStorage.clear();
    localStorage.setItem('pythomon.ai.v1', JSON.stringify(config));
  }, savedConfig);
  await page.route('https://api.example.com/v1/chat/completions', async (route) => {
    calls.push(JSON.parse(route.request().postData() || '{}'));
    await route.fulfill({ status: 200, contentType: 'application/json', body: '{"choices":[]}' });
  });
  await page.goto('/?debug=title');
  await expect(page.locator('#ai-startup-confirm')).toBeVisible();
  await expect(page.locator('.ai-settings-panel')).toContainText('Do not use a production API key unless you understand the risks. Use a dedicated key with a low spending limit.');
  expect(await page.evaluate(() => PM.ai.status().enabled)).toBe(false);
  expect(await page.evaluate(() => PM.ai.status().confirmationRequired)).toBe(true);
  expect(await page.evaluate(() => PM.ui.menu)).toBeNull();
  expect((await page.evaluate((config) => PM.ai.test(config), savedConfig)).ok).toBe(false);
  await page.evaluate(() => PM.ai.prefetch({ topic: 'int', tier: 'novice', used: [], codes: [] }));
  expect(calls).toHaveLength(0);

  await page.click('#ai-startup-confirm');
  await page.waitForFunction(() => !!PM.ui.menu);
  await expect(page.locator('#ai-startup-confirm')).toHaveCount(0);
  expect(await page.evaluate(() => PM.ai.status().enabled)).toBe(true);
  expect(await page.evaluate(() => PM.ai.status().confirmationRequired)).toBe(false);
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('pythomon.ai.v1')).key)).toBe('sk-test-key');
});

test('the startup confirmation works with Enter and reappears after reload', async ({ page }) => {
  await page.addInitScript((config) => {
    if (!sessionStorage.getItem('seeded')) {
      localStorage.setItem('pythomon.ai.v1', JSON.stringify(config));
      sessionStorage.setItem('seeded', '1');
    }
  }, savedConfig);
  await page.goto('/?debug=title');
  await expect(page.locator('#ai-startup-confirm')).toBeFocused();
  await page.keyboard.press('Enter');
  await page.waitForFunction(() => !!PM.ui.menu);
  await page.reload();
  await expect(page.locator('#ai-startup-confirm')).toBeVisible();
  expect(await page.evaluate(() => PM.ai.status().enabled)).toBe(false);
  await page.click('#ai-startup-confirm');
  await page.waitForFunction(() => !!PM.ui.menu);
});

test('keyless startup needs no confirmation', async ({ page }) => {
  await page.addInitScript(() => localStorage.clear());
  await page.goto('/?debug=title');
  await page.waitForFunction(() => !!window.PM && !!PM.ui.menu);
  await expect(page.locator('#ai-startup-confirm')).toHaveCount(0);
  expect(await page.evaluate(() => PM.ai.status().confirmationRequired)).toBe(false);
});
