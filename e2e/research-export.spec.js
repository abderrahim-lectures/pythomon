import { test, expect } from '@playwright/test';
import fs from 'node:fs';

function collectErrors(page) {
  const errors = [];
  page.on('pageerror', (error) => errors.push(String(error)));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  return errors;
}

async function openDialogFromMenu(page, index) {
  await page.waitForFunction(() => !!window.PM && !!PM.ui.menu);
  for (let i = 0; i < index; i++) {
    await page.keyboard.press('ArrowDown');
    await page.waitForTimeout(80);
  }
  await page.keyboard.press('Enter');
  await page.waitForSelector('#research-format');
}

async function openDialog(page) {
  await page.evaluate(() => { PM.researchUI.open(); });
  await page.waitForSelector('#research-format');
}

async function clickDownload(page) {
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.click('#research-download')
  ]);
  const path = await download.path();
  return {
    filename: download.suggestedFilename(),
    text: fs.readFileSync(path, 'utf8')
  };
}

async function seedEvents(page) {
  await page.evaluate(() => {
    PM.research.record('question', 'answered', {
      object: { id: 'q-int-1', type: 'question', questionId: 'int-n1', topic: 'int', tier: 'novice', kind: 'mc' },
      result: { success: false, correct: false, attempts: 2, response: 'print(42)' },
      extensions: { durationMs: 1200, hintUsed: true }
    });
    PM.research.record('reflection', 'reflected', {
      object: { id: 'r-1', type: 'reflection' },
      result: { success: true },
      extensions: { durationMs: 500 }
    });
  });
}

test('EXPORT in the pause menu and START on the teacher screen open the research dialog', async ({ page }) => {
  const errors = collectErrors(page);
  await page.addInitScript(() => localStorage.clear());
  await page.goto('/?debug=pause');
  // PYTHON, SKILLS, TEACH, PARTY, BAG, SAVE, EXPORT, AI KEY, CODEX, EXIT
  await openDialogFromMenu(page, 6);
  await page.keyboard.press('Escape');
  await expect(page.locator('#research-format')).toHaveCount(0);

  await page.goto('/?debug=pause');
  await page.waitForFunction(() => !!window.PM && !!PM.ui.menu);
  for (let i = 0; i < 2; i++) {
    await page.keyboard.press('ArrowDown');
    await page.waitForTimeout(80);
  }
  await page.keyboard.press('Enter');
  await page.waitForFunction(() => PM.teacherActive && PM.teacherActive());
  await page.keyboard.press('Tab');
  await page.waitForSelector('#research-format');
  expect(errors).toEqual([]);
});

test('preview matches the downloaded file for JSON, CSV and TXT', async ({ page }) => {
  const errors = collectErrors(page);
  await page.addInitScript(() => localStorage.clear());
  await page.goto('/?debug=title');
  await page.waitForFunction(() => !!window.PM && !!PM.research);
  await seedEvents(page);
  await openDialog(page);

  await expect(page.locator('#research-response-text')).not.toBeChecked();
  const expectedPrefix = {
    json: '{',
    csv: 'eventId,timestamp',
    txt: 'Pythomon research export'
  };
  const expectedExt = { json: '.json', csv: '.csv', txt: '.txt' };

  for (const format of ['json', 'csv', 'txt']) {
    await page.selectOption('#research-format', format);
    await page.waitForFunction(
      (prefix) => {
        const el = document.getElementById('research-preview');
        return el && el.textContent.startsWith(prefix);
      },
      expectedPrefix[format]
    );
    const preview = await page.locator('#research-preview').textContent();
    const downloaded = await clickDownload(page);
    expect(downloaded.filename).toMatch(/^pythomon-research-.+-all\.(json|csv|txt)$/);
    expect(downloaded.filename.endsWith(expectedExt[format])).toBe(true);
    expect(downloaded.text).toBe(preview);
  }
  expect(errors).toEqual([]);
});

test('filters update the preview and empty export is disabled with an error', async ({ page }) => {
  const errors = collectErrors(page);
  await page.addInitScript(() => localStorage.clear());
  await page.goto('/?debug=title');
  await page.waitForFunction(() => !!window.PM && !!PM.research);
  const ids = await page.evaluate(() => {
    const first = PM.research.currentSession().id;
    PM.research.record('question', 'answered', {
      object: { id: 'q-int-1', type: 'question', questionId: 'int-n1', topic: 'int' },
      result: { success: false, response: 'print(42)' },
      extensions: { durationMs: 1200 }
    });
    PM.research.record('reflection', 'reflected', {
      object: { id: 'r-1', type: 'reflection' },
      result: { success: true }
    });
    const next = PM.research.startSession(Date.now());
    PM.research.record('progression', 'progressed', {
      object: { id: 'p-1', type: 'progression' },
      result: { success: true }
    });
    return { first, next: next.id };
  });
  await openDialog(page);

  // Session filter: the older session has the question, not the progression event.
  await page.selectOption('#research-session', ids.first);
  await expect(page.locator('#research-preview')).toContainText('q-int-1');
  await expect(page.locator('#research-preview')).not.toContainText('"progressed"');
  await page.selectOption('#research-session', ids.next);
  await expect(page.locator('#research-preview')).toContainText('progressed');
  await expect(page.locator('#research-preview')).not.toContainText('q-int-1');

  // Category filter: all sessions, question unchecked removes the question event.
  await page.selectOption('#research-session', 'all');
  await page.locator('#research-cat-question').uncheck();
  await expect(page.locator('#research-preview')).not.toContainText('q-int-1');
  await expect(page.locator('#research-preview')).toContainText('reflected');

  // Response text defaults off; checking it shows a warning and adds the text.
  await page.locator('#research-cat-question').check();
  await expect(page.locator('#research-response-text')).not.toBeChecked();
  await expect(page.locator('#research-preview')).not.toContainText('print(42)');
  await page.locator('#research-response-text').check();
  await expect(page.locator('.research-panel .ai-settings-warning').first()).toContainText('Response text');
  await expect(page.locator('#research-preview')).toContainText('print(42)');

  // Empty selection disables download and shows a clear error.
  for (const category of ['session', 'question', 'feedback', 'mastery', 'reflection',
    'progression', 'collaboration', 'signal', 'system']) {
    await page.locator('#research-cat-' + category).uncheck();
  }
  await expect(page.locator('.research-error')).toContainText('Empty selection');
  await expect(page.locator('#research-download')).toBeDisabled();
  expect(errors).toEqual([]);
});

test('response text warning and system events stay local without response text', async ({ page }) => {
  const errors = collectErrors(page);
  await page.addInitScript(() => localStorage.clear());
  await page.goto('/?debug=title');
  await page.waitForFunction(() => !!window.PM && !!PM.research);
  await seedEvents(page);
  await openDialog(page);

  await page.locator('#research-response-text').check();
  await expect(page.locator('.research-panel .ai-settings-warning').first()).toContainText('Response text');
  await clickDownload(page);

  const system = await page.evaluate(() => {
    const snap = PM.research.snapshot();
    return snap.events
      .filter((event) => event.context && event.context.category === 'system')
      .map((event) => ({
        verb: event.verb && event.verb.id,
        text: JSON.stringify(event)
      }));
  });
  const verbs = system.map((event) => event.verb);
  expect(verbs).toContain('export.previewed');
  expect(verbs).toContain('export.downloaded');
  expect(system.some((event) => event.text.includes('print(42)'))).toBe(false);
  expect(errors).toEqual([]);
});

test('delete needs two-step confirmation, cancels cleanly and preserves unrelated state', async ({ page }) => {
  const errors = collectErrors(page);
  await page.addInitScript(() => {
    localStorage.clear();
    localStorage.setItem('pythomon.ai.v1', JSON.stringify({
      endpoint: 'https://api.example.com/v1',
      model: 'test-model',
      key: 'sk-keep-this'
    }));
    localStorage.setItem('pythomon.save.v1', JSON.stringify({ marker: 'keep-save' }));
  });
  await page.goto('/?debug=title');
  await page.waitForSelector('#ai-startup-confirm');
  await page.click('#ai-startup-confirm');
  await page.waitForFunction(() => !!window.PM && !!PM.research);
  const ids = await page.evaluate(() => {
    const first = PM.research.currentSession().id;
    PM.research.record('question', 'answered', {
      object: { id: 'q-old-1', type: 'question', questionId: 'int-n1' },
      result: { success: false, response: 'print(42)' }
    });
    const next = PM.research.startSession(Date.now());
    PM.research.record('reflection', 'reflected', {
      object: { id: 'r-cur-1', type: 'reflection' },
      result: { success: true }
    });
    return { first, next: next.id };
  });
  await openDialog(page);

  await page.selectOption('#research-delete-target', ids.first);
  await page.click('#research-delete');
  await expect(page.locator('#research-delete-confirm')).toBeVisible();
  await page.click('#research-delete-cancel');
  await expect(page.locator('#research-delete-confirm')).toHaveCount(0);
  let snap = await page.evaluate(() => PM.research.snapshot());
  expect(snap.sessions.some((s) => s.id === ids.first)).toBe(true);
  expect(snap.events.some((e) => e.object && e.object.id === 'q-old-1')).toBe(true);

  // Confirm deletes only the selected session.
  await page.click('#research-delete');
  await page.click('#research-delete-confirm');
  await page.waitForFunction((id) => !PM.research.snapshot().sessions.some((s) => s.id === id), ids.first);
  await expect(page.getByText('DELETED session ' + ids.first, { exact: true })).toBeVisible();
  await expect(page.locator('#research-delete-target')).toHaveValue('all');
  snap = await page.evaluate(() => PM.research.snapshot());
  expect(snap.sessions.some((s) => s.id === ids.next)).toBe(true);
  expect(snap.events.some((e) => e.object && e.object.id === 'q-old-1')).toBe(false);
  expect(snap.events.some((e) => e.object && e.object.id === 'r-cur-1')).toBe(true);
  expect(snap.events.some((e) => e.verb && e.verb.id === 'data.deleted')).toBe(true);
  expect((await page.evaluate(() => JSON.parse(localStorage.getItem('pythomon.ai.v1')))).key).toBe('sk-keep-this');
  expect(await page.evaluate(() => localStorage.getItem('pythomon.save.v1'))).toContain('keep-save');

  // Current session delete leaves other sessions and unrelated state alone.
  await page.selectOption('#research-delete-target', 'current');
  await page.click('#research-delete');
  await page.click('#research-delete-confirm');
  await page.waitForFunction(() => !PM.research.snapshot().events.some(
    (e) => e.object && e.object.id === 'r-cur-1'));
  expect((await page.evaluate(() => JSON.parse(localStorage.getItem('pythomon.ai.v1')))).key).toBe('sk-keep-this');

  // Delete all clears research data but keeps unrelated state.
  await page.selectOption('#research-delete-target', 'all');
  await page.click('#research-delete');
  await page.click('#research-delete-confirm');
  await page.waitForFunction(() => !PM.research.snapshot().events.some(
    (e) => e.object && (e.object.id === 'q-old-1' || e.object.id === 'r-cur-1')));
  const keep = await page.evaluate(() => ({
    ai: JSON.parse(localStorage.getItem('pythomon.ai.v1')),
    save: localStorage.getItem('pythomon.save.v1')
  }));
  expect(keep.ai.key).toBe('sk-keep-this');
  expect(keep.save).toContain('keep-save');
  const pausedAfterDelete = await page.evaluate(() => {
    const session = PM.research.currentSession();
    return { paused: session.paused, reasons: Object.keys(session.pauseReasons || {}) };
  });
  expect(pausedAfterDelete.paused).toBe(true);
  expect(pausedAfterDelete.reasons).toContain('research-dialog');
  expect(errors).toEqual([]);
});

test('delete all removes every Pythomon key only after confirmation', async ({ page }) => {
  const errors = collectErrors(page);
  await page.addInitScript(() => {
    localStorage.clear();
    localStorage.setItem('pythomon.ai.v1', JSON.stringify({ endpoint: 'https://api.example.com/v1', model: 'test-model', key: 'sk-delete-me' }));
    localStorage.setItem('pythomon.save.v1', JSON.stringify({ marker: 'delete-save' }));
    localStorage.setItem('pythomon.muted', '1');
    localStorage.setItem('other-project.v1', 'keep-me');
  });
  await page.goto('/?debug=title');
  await page.waitForSelector('#ai-startup-confirm');
  await page.click('#ai-startup-confirm');
  await page.waitForFunction(() => window.PM && PM.research && PM.ui.menu);
  const before = await page.evaluate(async () => {
    const identity = await import('/node_modules/@trystero-p2p/core/dist/identity.mjs');
    const user = await identity.resolveUserIdentity('pythomon.example.com', 'delete-all-test', {});
    return { participant: PM.research.snapshot().participantId, userId: user.userId };
  });
  await openDialog(page);

  await page.click('#research-delete-all');
  await expect(page.locator('#research-delete-all-confirm')).toBeVisible();
  await page.click('#research-delete-all-cancel');
  expect(await page.evaluate(() => localStorage.getItem('pythomon.save.v1'))).toContain('delete-save');
  expect(await page.evaluate(() => localStorage.getItem('pythomon.ai.v1'))).toContain('sk-delete-me');

  await page.evaluate(() => {
    const request = navigator.locks.request.bind(navigator.locks);
    window.__identityLockRequest = request;
    Object.defineProperty(navigator.locks, 'request', {
      configurable: true,
      value: (...args) => new Promise((resolve) => {
        window.__releaseIdentityLock = () => resolve(request(...args));
      })
    });
  });
  await page.click('#research-delete-all');
  await page.click('#research-delete-all-confirm');
  await expect(page.locator('#research-delete-all-confirm')).toBeDisabled();
  await expect(page.locator('#research-delete-all-cancel')).toBeDisabled();
  await expect(page.getByRole('button', { name: 'CLOSE', exact: true })).toBeDisabled();
  await page.keyboard.press('Escape');
  expect(await page.evaluate(() => PM.researchUI.active)).toBe(true);
  await page.waitForFunction(() => typeof window.__releaseIdentityLock === 'function');
  await page.evaluate(() => {
    Object.defineProperty(navigator.locks, 'request', { configurable: true, value: window.__identityLockRequest });
    window.__releaseIdentityLock();
  });
  await page.waitForFunction(() => !PM.researchUI.active && !!PM.ui.menu);
  const stored = await page.evaluate(() => ({
    research: localStorage.getItem('pythomon.research.v1'),
    ai: localStorage.getItem('pythomon.ai.v1'),
    save: localStorage.getItem('pythomon.save.v1'),
    muted: localStorage.getItem('pythomon.muted'),
    other: localStorage.getItem('other-project.v1')
  }));
  expect(stored).toEqual({ research: null, ai: null, save: null, muted: null, other: 'keep-me' });
  expect(await page.evaluate(() => PM.research.snapshot().events)).toEqual([]);
  expect(await page.evaluate(() => PM.ai.status().hasKey)).toBe(false);
  expect(await page.evaluate(() => PM.state)).toBeNull();
  await page.evaluate(() => {
    Object.defineProperty(document, 'visibilityState', { value: 'hidden', configurable: true });
    document.dispatchEvent(new Event('visibilitychange'));
    window.dispatchEvent(new Event('pagehide'));
  });
  await page.waitForTimeout(100);
  expect(await page.evaluate(() => localStorage.getItem('pythomon.research.v1'))).toBeNull();
  const next = await page.evaluate(async () => {
    PM.research.startSession(Date.now());
    const identity = await import('/node_modules/@trystero-p2p/core/dist/identity.mjs');
    const user = await identity.resolveUserIdentity('pythomon.example.com', 'delete-all-test', {});
    return { participant: PM.research.snapshot().participantId, userId: user.userId };
  });
  expect(next.participant).not.toBe(before.participant);
  expect(next.userId).not.toBe(before.userId);
  expect(errors).toEqual([]);
});

test('delete all reports a failed key removal without claiming success', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.clear();
    localStorage.setItem('pythomon.ai.v1', JSON.stringify({ endpoint: 'https://api.example.com/v1', model: 'test-model', key: 'sk-delete-me' }));
    localStorage.setItem('pythomon.save.v1', JSON.stringify({ marker: 'keep-on-failure' }));
    const removeItem = Storage.prototype.removeItem;
    Storage.prototype.removeItem = function (key) {
      if (key === 'pythomon.save.v1') throw new Error('denied');
      return removeItem.call(this, key);
    };
  });
  await page.goto('/?debug=title');
  await page.waitForSelector('#ai-startup-confirm');
  await page.click('#ai-startup-confirm');
  await page.waitForFunction(() => window.PM && PM.research && PM.ui.menu);
  await openDialog(page);
  await page.click('#research-delete-all');
  await page.click('#research-delete-all-confirm');
  await expect(page.locator('.research-error, .ai-settings-error').last()).toContainText('Delete incomplete');
  expect(await page.evaluate(() => PM.researchUI.active)).toBe(true);
  expect(await page.evaluate(() => localStorage.getItem('pythomon.save.v1'))).toContain('keep-on-failure');
  expect(await page.evaluate(() => PM.ai.status().hasKey)).toBe(false);
  await expect(page.locator('.ai-settings-message').filter({ hasText: 'DELETED ALL' })).toHaveCount(0);
});

test('dialog keyboard controls work and Escape preserves the teacher screen', async ({ page }) => {
  await page.goto('/?debug=pause');
  await page.waitForFunction(() => window.PM && PM.ui.menu);
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  await page.waitForFunction(() => PM.teacherActive && PM.teacherActive());
  await page.keyboard.press('Tab');
  await page.waitForFunction(() => PM.researchUI && PM.researchUI.active);

  await page.locator('#research-format').focus();
  await page.keyboard.press('Shift+Tab');
  await expect(page.locator('#research-delete-all')).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.locator('#research-format')).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await expect(page.locator('#research-format')).toHaveValue('csv');
  await page.keyboard.press('Tab');
  expect(await page.evaluate(() => document.activeElement.id)).not.toBe('research-format');
  await page.locator('#research-cat-question').focus();
  await page.keyboard.press('Space');
  await expect(page.locator('#research-cat-question')).not.toBeChecked();
  await page.keyboard.press('Escape');
  await page.waitForFunction(() => !PM.researchUI.active);
  expect(await page.evaluate(() => PM.teacherActive())).toBe(true);
});

test('a failed storage write shows a deletion error and keeps the log', async ({ page }) => {
  await page.addInitScript(() => {
    const setItem = Storage.prototype.setItem;
    Storage.prototype.setItem = function (key, value) {
      if (key === 'pythomon.research.v1' && window.failResearchWrites) {
        throw new Error('quota');
      }
      return setItem.call(this, key, value);
    };
  });
  await page.goto('/?debug=title');
  await page.waitForFunction(() => window.PM && PM.research && PM.research.currentSession());
  await page.evaluate(() => {
    PM.research.record('question', 'answered', { object: { id: 'keep-after-failed-delete' } });
    window.failResearchWrites = true;
  });
  await openDialog(page);
  await page.selectOption('#research-delete-target', 'all');
  await page.click('#research-delete');
  await page.click('#research-delete-confirm');
  await expect(page.getByRole('alert')).toContainText('Delete failed');
  expect(await page.evaluate(() => PM.research.snapshot().events.some(
    (event) => event.object.id === 'keep-after-failed-delete'))).toBe(true);
});

test('sessions persist across reload and pagehide closes the current session', async ({ page }) => {
  const errors = collectErrors(page);
  await page.goto('/?debug=title');
  await page.waitForFunction(() => !!window.PM && !!PM.research && !!PM.research.currentSession());
  const first = await page.evaluate(() => {
    const id = PM.research.currentSession().id;
    PM.research.record('question', 'answered', {
      object: { id: 'q-reload-1', type: 'question', questionId: 'int-n1' },
      result: { success: true }
    });
    return id;
  });

  await page.reload();
  await page.waitForFunction(() => !!window.PM && !!PM.research && !!PM.research.currentSession());
  const after = await page.evaluate(() => {
    const snap = PM.research.snapshot();
    return {
      current: PM.research.currentSession().id,
      sessions: snap.sessions,
      events: snap.events
    };
  });
  expect(after.current).not.toBe(first);
  const old = after.sessions.find((s) => s.id === first);
  expect(old).toBeTruthy();
  expect(old.endedAt).not.toBeNull();
  expect(after.sessions.some((s) => s.id === after.current)).toBe(true);
  expect(after.events.some((e) => e.object && e.object.id === 'q-reload-1')).toBe(true);
  expect(errors).toEqual([]);
});

test('a back-forward cache restore starts a fresh recorded session', async ({ page }) => {
  await page.goto('/?debug=title');
  await page.waitForFunction(() => window.PM && PM.research && PM.research.currentSession());
  const first = await page.evaluate(() => PM.research.currentSession().id);
  await page.evaluate(() => {
    window.dispatchEvent(new PageTransitionEvent('pagehide'));
    window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true }));
  });
  await page.waitForFunction((old) => PM.research.currentSession() && PM.research.currentSession().id !== old, first);
  const current = await page.evaluate(() => PM.research.currentSession().id);
  const events = await page.evaluate(() => PM.research.snapshot().events);
  expect(events.some((event) => event.verb.id === 'session-started' && event.context.sessionId === current)).toBe(true);

  await openDialog(page);
  await page.evaluate(() => {
    window.dispatchEvent(new PageTransitionEvent('pagehide'));
    window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true }));
  });
  await page.waitForTimeout(150);
  const restored = await page.evaluate(() => {
    const session = PM.research.currentSession();
    return { paused: session.paused, reasons: Object.keys(session.pauseReasons || {}) };
  });
  expect(restored.paused).toBe(true);
  expect(restored.reasons).toContain('research-dialog');
});

test('dialog pause reason nests with the hidden pause reason', async ({ page }) => {
  const errors = collectErrors(page);
  await page.addInitScript(() => localStorage.clear());
  await page.goto('/?debug=title');
  await page.waitForFunction(() => !!window.PM && !!PM.research && !!PM.research.currentSession());
  await openDialog(page);
  await page.evaluate(() => PM.research.pause('hidden', Date.now()));
  await page.keyboard.press('Escape');
  await expect(page.locator('#research-format')).toHaveCount(0);
  const stillPaused = await page.evaluate(() => {
    const s = PM.research.currentSession();
    return { paused: s.paused, reasons: Object.keys(s.pauseReasons || {}) };
  });
  expect(stillPaused.paused).toBe(true);
  expect(stillPaused.reasons).toContain('hidden');
  const resumed = await page.evaluate(() => {
    PM.research.resume('hidden', Date.now());
    return PM.research.currentSession().paused;
  });
  expect(resumed).toBe(false);
  expect(errors).toEqual([]);
});
