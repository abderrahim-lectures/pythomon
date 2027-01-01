import { test, expect } from '@playwright/test';

test('question history keeps timing, mistakes and estimates locally and anonymizes export by default', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(String(error)));
  await page.addInitScript(() => {
    localStorage.clear();
    localStorage.setItem('pythomon.ai.v1', JSON.stringify({
      endpoint: 'https://secret.invalid', key: 'sk-test-secret-123', model: 'private-model'
    }));
  });
  await page.goto('/?debug=pc&id=int-n4');
  await page.waitForSelector('#ai-startup-confirm');
  await page.click('#ai-startup-confirm');
  await page.waitForFunction(() => window.PM && PM.pc.active);
  await page.keyboard.type('4');
  await page.keyboard.press('Enter');
  await page.waitForFunction(() => PM.pc.inspect() && PM.pc.inspect().phase === 'feedback');
  await page.keyboard.press('Enter'); // RETRY
  await page.waitForFunction(() => PM.pc.inspect() && PM.pc.inspect().phase === 'answer');
  await page.keyboard.press('Backspace');
  await page.keyboard.type('5');
  await page.keyboard.press('Enter');
  await page.waitForFunction(() => PM.pc.inspect() && PM.pc.inspect().phase === 'feedback');
  await page.keyboard.press('Escape');
  await page.waitForFunction(() => !PM.pc.active);

  const data = await page.evaluate(() => {
    const snapshot = PM.research.snapshot();
    return {
      snapshot,
      serialized: JSON.stringify(snapshot),
      anonymous: PM.researchExport.buildExport(snapshot, {
        format: 'json', categories: ['question'], includeResponseText: false
      }),
      withText: PM.researchExport.buildExport(snapshot, {
        format: 'json', categories: ['question'], includeResponseText: true
      })
    };
  });

  const questions = data.snapshot.events.filter((event) => event.context.category === 'question');
  const shown = questions.filter((event) => event.verb.id === 'shown');
  const answers = questions.filter((event) => event.verb.id === 'response-submitted');
  const retries = questions.filter((event) => event.verb.id === 'retry');
  const completed = questions.filter((event) => event.verb.id === 'completed');
  expect(shown).toHaveLength(1);
  expect(answers).toHaveLength(2);
  expect(retries).toHaveLength(1);
  expect(completed).toHaveLength(1);
  expect(answers[0].result.success).toBe(false);
  expect(answers[0].result.extensions.firstAttempt).toBe(true);
  expect(answers[1].result.success).toBe(true);
  expect(answers[1].result.extensions.firstAttempt).toBe(false);
  expect(answers[0].result.extensions.elapsedMs).toBeGreaterThanOrEqual(0);
  expect(answers[0].result.extensions.activeMs).toBeGreaterThanOrEqual(0);
  expect(completed[0].result.extensions.attempts).toBe(2);
  expect(completed[0].result.extensions.mistakes).toBe(1);
  expect(answers[0].result.response).toBeDefined();
  expect(answers[0].actor.account.name).toBe(data.snapshot.participantId);
  expect(answers[0].context.registration).toBe(answers[0].context.sessionId);

  const estimates = data.snapshot.events.filter((event) => event.verb.id === 'estimate-updated');
  expect(estimates).toHaveLength(1);
  expect(estimates[0].result.extensions.eloBefore).toBeDefined();
  expect(estimates[0].result.extensions.eloAfter).toBeDefined();
  expect(estimates[0].result.extensions.bktBefore).toBeDefined();
  expect(estimates[0].result.extensions.bktAfter).toBeDefined();

  expect(data.serialized).not.toContain('sk-test-secret-123');
  expect(data.serialized).not.toContain('secret.invalid');
  expect(data.serialized).not.toContain('NOVA');
  expect(data.anonymous.text).not.toContain('responseText');
  expect(data.anonymous.text).not.toContain('sk-test-secret-123');
  expect(data.withText.text).toContain('responseText');
  expect(data.withText.warnings.length).toBeGreaterThan(0);
  expect(errors).toEqual([]);
});

test('back-forward recovery preserves in-flight question active time', async ({ page }) => {
  await page.goto('/?debug=pc&id=int-n4');
  await page.waitForFunction(() => window.PM && PM.pc.active);
  await page.waitForTimeout(150);
  await page.evaluate(() => {
    window.dispatchEvent(new PageTransitionEvent('pagehide'));
    window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true }));
  });
  await page.waitForTimeout(200);
  await page.keyboard.type('5');
  await page.keyboard.press('Enter');
  await page.waitForFunction(() => PM.pc.inspect() && PM.pc.inspect().phase === 'feedback');
  const answer = await page.evaluate(() => PM.research.snapshot().events.find(
    (event) => event.verb.id === 'response-submitted'));
  expect(answer.result.extensions.activeMs).toBeGreaterThan(200);
  expect(answer.result.extensions.activeMs).toBeLessThanOrEqual(answer.result.extensions.elapsedMs);
});

test('fill answers and reflection origins retain local detail without forced text export', async ({ page }) => {
  await page.addInitScript(() => localStorage.clear());
  await page.goto('/?debug=pc&id=int-n4');
  await page.waitForFunction(() => window.PM && PM.pc.active);
  await page.keyboard.type('5');
  await page.keyboard.press('Enter');
  await page.waitForFunction(() => PM.pc.inspect() && PM.pc.inspect().phase === 'feedback');
  await page.keyboard.press('Escape');
  await page.waitForFunction(() => !PM.pc.active);

  await page.evaluate(() => { PM.debrief('null'); });
  await page.waitForFunction(() => PM.debrief.active);
  await page.keyboard.press('Enter');
  await page.waitForFunction(() => !PM.debrief.active);

  const out = await page.evaluate(() => {
    const events = PM.research.snapshot().events;
    return {
      answer: events.find((event) => event.verb.id === 'response-submitted'),
      reflection: events.find((event) => event.verb.id === 'skipped' || event.verb.id === 'saved'),
      exported: PM.researchExport.buildExport(PM.research.snapshot(), {
        format: 'json', categories: ['question', 'reflection'], includeResponseText: false
      }).text,
      exportedWithText: PM.researchExport.buildExport(PM.research.snapshot(), {
        format: 'json', categories: ['reflection'], includeResponseText: true
      }).text
    };
  });
  expect(out.answer.result.response).toBe('print(2 ** 5)');
  expect(out.answer.result.extensions.fullResponse).toBe('print(2 ** 5)');
  expect(out.reflection.result.extensions.origin).toBe('empty-save');
  expect(out.exported).not.toContain('print(2 ** 5)');
  expect(out.exported).not.toContain('keep going');
  expect(out.exportedWithText).not.toContain('keep going');
});
