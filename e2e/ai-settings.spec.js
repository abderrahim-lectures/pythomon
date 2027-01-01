import { test, expect } from '@playwright/test';

function collectErrors(page) {
  const errors = [];
  page.on('pageerror', (error) => errors.push(String(error)));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  return errors;
}

test('AI settings stores an OpenAI-compatible key and keeps it out of the save', async ({ page }) => {
  const errors = collectErrors(page);
  await page.addInitScript(() => localStorage.clear());
  await page.goto('/?debug=title');
  await page.waitForFunction(() => !!window.PM && !!PM.ui.menu);

  // No save exists, so the title menu is NEW GAME, HOW TO PLAY, 2P CO-OP, 2P VERSUS, AI SETTINGS.
  for (let i = 0; i < 4; i++) {
    await page.keyboard.press('ArrowDown');
    await page.waitForTimeout(90);
  }
  await page.keyboard.press('Enter');
  await page.waitForSelector('#ai-endpoint');

  await page.fill('#ai-endpoint', 'https://api.example.com/v1');
  await page.fill('#ai-key', 'sk-test-key');
  await page.fill('#ai-model', 'test-model');
  await page.fill('#ai-models', 'test-model, second-model');
  await page.click('button[type=submit]');

  const status = await page.evaluate(() => PM.ai.status());
  expect(status.endpoint).toBe('https://api.example.com/v1');
  expect(status.hasKey).toBe(true);
  expect(status.enabled).toBe(true);
  expect(status.model).toBe('test-model');
  expect(status.models).toEqual(['test-model', 'second-model']);
  expect(status.analysisReady).toBe(true);

  const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('pythomon.ai.v1')));
  expect(stored.key).toBe('sk-test-key');
  expect(stored.models).toEqual(['test-model', 'second-model']);
  expect(await page.evaluate(() => localStorage.getItem('pythomon.save.v1'))).toBeNull();
  expect(await page.evaluate(() => JSON.stringify(PM.state))).not.toContain('sk-test-key');

  await page.screenshot({ path: 'test-results/ai-settings.png', fullPage: true });

  await page.keyboard.press('Escape');
  await expect(page.locator('#ai-endpoint')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('the TEST KEY button checks the form values without saving them', async ({ page }) => {
  await page.addInitScript(() => localStorage.clear());
  let seen = null;
  await page.route('https://api.example.com/v1/chat/completions', async (route) => {
    seen = JSON.parse(route.request().postData() || '{}');
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ choices: [{ message: { content: 'ok' } }] })
    });
  });

  await page.goto('/?debug=title');
  await page.waitForFunction(() => !!window.PM && !!PM.ui.menu);
  for (let i = 0; i < 4; i++) {
    await page.keyboard.press('ArrowDown');
    await page.waitForTimeout(90);
  }
  await page.keyboard.press('Enter');
  await page.waitForSelector('#ai-endpoint');

  await page.fill('#ai-endpoint', 'https://api.example.com/v1');
  await page.fill('#ai-key', 'sk-test-key');
  await page.fill('#ai-model', 'test-model');
  await page.getByRole('button', { name: 'TEST KEY' }).click();

  await expect(page.locator('.ai-settings-test.ok')).toContainText('KEY OK');
  await expect(page.locator('.ai-settings-test.ok')).toContainText('HTTP 200');
  expect(seen.model).toBe('test-model');

  // A test must not write the configuration.
  expect(await page.evaluate(() => localStorage.getItem('pythomon.ai.v1'))).toBeNull();
  expect(await page.evaluate(() => PM.ai.current().endpoint)).not.toBe('https://api.example.com/v1');
});

test('AI settings ignores gameplay keys while open', async ({ page }) => {
  await page.goto('/?debug=world&map=verdant&x=9&y=9');
  await page.waitForFunction(() => !!window.PM && PM.world.ready);
  const before = await page.evaluate(() => ({ x: PM.world.x, y: PM.world.y }));

  await page.evaluate(() => { PM.aiSettings.open(); });
  await page.waitForSelector('#ai-endpoint');

  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowDown');
  await page.waitForTimeout(200);
  const after = await page.evaluate(() => ({ x: PM.world.x, y: PM.world.y }));
  expect(after).toEqual(before);

  await page.keyboard.press('Escape');
  await expect(page.locator('#ai-endpoint')).toHaveCount(0);
});
