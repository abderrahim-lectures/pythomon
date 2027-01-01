import { test, expect } from '@playwright/test';

const endpoint = 'https://api.example.com/v1/chat/completions';

function collectErrors(page) {
  const errors = [];
  page.on('pageerror', (error) => errors.push(String(error)));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  return errors;
}

async function seedLearner(page, models) {
  await page.evaluate((modelIds) => {
    for (let i = 0; i < 5; i++) {
      PM.research.record('question', 'response-submitted', {
        object: { id: 'secret-question-id', type: 'quiz' },
        extensions: { questionId: 'secret-question-id', topic: 'int', tier: 'novice', kind: 'mc' },
        result: {
          success: i !== 4,
          response: 'secret raw answer with Ada Lovelace',
          extensions: {
            attempt: 1,
            firstAttempt: true,
            activeMs: 10000,
            input: 'secret input',
            fullResponse: 'secret full response',
            execution: { error: 'secret code and path' }
          }
        }
      });
    }
    PM.research.record('mastery', 'estimate-updated', {
      object: { id: 'secret-question-id', type: 'estimate' },
      extensions: { topic: 'int', tier: 'novice', kind: 'mc', mode: 'elo' },
      result: { success: true, extensions: {
        eloBefore: 1200, eloAfter: 1263, bktBefore: 0.6, bktAfter: 0.63,
        predictionBefore: 0.7, predictionAfter: 0.77
      } }
    });
    PM.research.record('reflection', 'completed', {
      object: { id: 'secret-reflection', type: 'reflection' },
      result: { success: true, response: 'secret reflection text' }
    });
    PM.ai.configure({
      endpoint: 'https://api.example.com/v1',
      key: 'sk-test-key',
      model: modelIds[0],
      models: modelIds
    });
    PM.py.status = 'worker';
    PM.py.run = async () => ({ ok: true, stdout: '4\n', results: [] });
  }, models);
}

test('opt-in AI adaptation sends only the previewed anonymous summary to two models', async ({ page }) => {
  const errors = collectErrors(page);
  const calls = [];
  await page.addInitScript(() => localStorage.clear());
  await page.route(endpoint, async (route) => {
    const body = JSON.parse(route.request().postData() || '{}');
    calls.push(body);
    const system = body.messages[0].content;
    const content = /error analysis/i.test(system)
      ? { targets: [{ topic: 'int', tier: 'novice', kind: 'mc', priority: 0.8 }] }
      : { questions: [generatedQuestion] };
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ choices: [{ message: { content: JSON.stringify(content) } }] })
    });
  });
  await page.goto('/?debug=title');
  await page.waitForFunction(() => !!window.PM && !!PM.research && !!PM.aiAdaptive);
  await seedLearner(page, ['model-a', 'model-b']);
  const generatedQuestion = await page.evaluate(() => PM.questionStory.bind({
    kind: 'mc', topic: 'int', tier: 'novice', prompt: 'What is 2 + 2?',
    code: 'print(2 + 2)', options: ['4', '3', '5', '6'], answer: 0,
    explain: 'Two plus two is four.', difficulty: 0.2
  }));
  const secrets = await page.evaluate(() => ({
    participant: PM.research.snapshot().participantId,
    session: PM.research.snapshot().currentSessionId
  }));

  await page.evaluate(() => { PM.researchUI.open(); });
  await page.waitForSelector('#research-ai-preview');
  expect(calls).toHaveLength(0);
  const preview = await page.locator('#research-ai-preview').textContent();
  expect(preview).toContain('pythomon.adaptation-summary.v1');
  expect(preview).toContain('"topic": "int"');
  expect(preview).not.toContain(secrets.participant);
  expect(preview).not.toContain(secrets.session);
  expect(preview).not.toContain('secret raw answer');
  expect(preview).not.toContain('secret reflection text');
  expect(preview).not.toContain('secret code and path');
  await expect(page.locator('#research-analyze')).toBeDisabled();

  await page.check('#research-ai-consent');
  await expect(page.locator('#research-analyze')).toBeEnabled();
  await page.click('#research-analyze');
  await page.waitForSelector('#research-ai-targets');
  await page.check('#research-ai-consent');
  expect(calls).toHaveLength(2);
  expect(calls.map((call) => call.model)).toEqual(['model-a', 'model-b']);
  for (const call of calls) {
    expect(call.messages[1].content).toContain(preview);
    expect(JSON.stringify(call)).not.toContain(secrets.participant);
    expect(JSON.stringify(call)).not.toContain(secrets.session);
    expect(JSON.stringify(call)).not.toContain('secret raw answer');
    expect(JSON.stringify(call)).not.toContain('secret-question-id');
    expect(JSON.stringify(call)).not.toContain('secret input');
    expect(JSON.stringify(call)).not.toContain('secret full response');
    expect(JSON.stringify(call)).not.toContain('secret code and path');
    expect(JSON.stringify(call)).not.toContain('sk-test-key');
  }

  const generationPreview = await page.locator('#research-ai-targets').textContent();
  await page.click('#research-generate');
  await expect(page.locator('.ai-settings-message').last()).toContainText(
    '1 VALIDATED QUESTION READY FOR A MATCHING BATTLE CONTEXT', { timeout: 30000 }
  );
  expect(calls).toHaveLength(3);
  expect(calls[2].model).toBe('model-a');
  expect(calls[2].messages[1].content).toBe(generationPreview);
  expect(calls[2].messages[1].content).toContain(preview);
  const cache = await page.evaluate(() => PM.ai._cache.map((q) => ({ adaptive: q.adaptive, validated: q.validated, kind: q.kind })));
  expect(cache).toEqual([{ adaptive: true, validated: true, kind: 'mc' }]);
  const story = await page.evaluate(() => PM.ai._cache[0].story);
  expect(story.chapterId).toBe('ch2');
  expect(story.purpose.length).toBeGreaterThan(0);
  expect(calls[2].messages[1].content).toContain(JSON.stringify(story));

  const audit = await page.evaluate(() => JSON.stringify(PM.research.snapshot().events.filter((event) => {
    return event.verb.id.startsWith('adaptive-');
  })));
  expect(audit).not.toContain('model-a');
  expect(audit).not.toContain(preview);
  expect(audit).not.toContain('sk-test-key');
  await page.screenshot({ path: 'test-results/adaptive-ai.png', fullPage: true });
  expect(errors).toEqual([]);
});

test('revoking consent clears generation and sends no third request', async ({ page }) => {
  const calls = [];
  await page.addInitScript(() => localStorage.clear());
  await page.route(endpoint, async (route) => {
    const body = JSON.parse(route.request().postData() || '{}');
    calls.push(body);
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ choices: [{ message: { content: JSON.stringify({ targets: [{ topic: 'int', tier: 'novice', kind: 'mc', priority: 0.8 }] }) } }] })
    });
  });
  await page.goto('/?debug=title');
  await page.waitForFunction(() => !!window.PM && !!PM.research && !!PM.aiAdaptive);
  await seedLearner(page, ['model-a', 'model-b']);
  await page.evaluate(() => { PM.researchUI.open(); });
  await page.waitForSelector('#research-ai-preview');
  await page.check('#research-ai-consent');
  await page.click('#research-analyze');
  await page.waitForSelector('#research-ai-targets');
  await page.check('#research-ai-consent');
  await page.uncheck('#research-ai-consent');
  await expect(page.locator('#research-generate')).toHaveCount(0);
  expect(calls).toHaveLength(2);
});

test('deleting the log after analysis clears the preview without a render error', async ({ page }) => {
  const errors = collectErrors(page);
  await page.addInitScript(() => localStorage.clear());
  await page.route(endpoint, async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ choices: [{ message: { content: JSON.stringify({ targets: [{ topic: 'int', tier: 'novice', kind: 'mc', priority: 0.8 }] }) } }] })
    });
  });
  await page.goto('/?debug=title');
  await page.waitForFunction(() => !!window.PM && !!PM.research && !!PM.aiAdaptive);
  await seedLearner(page, ['model-a', 'model-b']);
  await page.evaluate(() => { PM.researchUI.open(); });
  await page.waitForSelector('#research-ai-preview');
  await page.check('#research-ai-consent');
  await page.click('#research-analyze');
  await page.waitForSelector('#research-ai-targets');
  await page.click('#research-delete');
  await page.click('#research-delete-confirm');
  await expect(page.locator('#research-ai-targets')).toHaveCount(0);
  await expect(page.locator('#research-ai-preview')).toContainText('No anonymous learning data');
  expect(await page.evaluate(() => PM.research.snapshot().events.length)).toBeGreaterThan(0);
  expect(errors).toEqual([]);
});

test('changing categories after analysis clears stale targets and consent', async ({ page }) => {
  const calls = [];
  await page.addInitScript(() => localStorage.clear());
  await page.route(endpoint, async (route) => {
    calls.push(JSON.parse(route.request().postData() || '{}'));
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ choices: [{ message: { content: JSON.stringify({ targets: [{ topic: 'int', tier: 'novice', kind: 'mc', priority: 0.8 }] }) } }] })
    });
  });
  await page.goto('/?debug=title');
  await page.waitForFunction(() => !!window.PM && !!PM.research && !!PM.aiAdaptive);
  await seedLearner(page, ['model-a', 'model-b']);
  await page.evaluate(() => { PM.researchUI.open(); });
  await page.waitForSelector('#research-ai-preview');
  await page.check('#research-ai-consent');
  await page.click('#research-analyze');
  await page.waitForSelector('#research-ai-targets');
  await page.check('#research-ai-consent');
  await page.uncheck('#research-cat-question');
  await expect(page.locator('#research-ai-targets')).toHaveCount(0);
  await expect(page.locator('#research-ai-consent')).not.toBeChecked();
  await expect(page.locator('#research-generate')).toHaveCount(0);
  expect(calls).toHaveLength(2);
});

test('one model leaves AI adaptation disabled and sends no request', async ({ page }) => {
  const calls = [];
  await page.addInitScript(() => localStorage.clear());
  await page.route(endpoint, async (route) => {
    calls.push(JSON.parse(route.request().postData() || '{}'));
    await route.fulfill({ status: 200, contentType: 'application/json', body: '{}' });
  });
  await page.goto('/?debug=title');
  await page.waitForFunction(() => !!window.PM && !!PM.research && !!PM.aiAdaptive);
  await seedLearner(page, ['model-a']);
  await page.evaluate(() => { PM.researchUI.open(); });
  await page.waitForSelector('#research-ai-preview');
  await expect(page.locator('#research-ai-consent')).toBeDisabled();
  await expect(page.locator('#research-analyze')).toBeDisabled();
  await expect(page.locator('.ai-settings-status').last()).toContainText('AI PATH OFF');
  expect(calls).toHaveLength(0);
});
