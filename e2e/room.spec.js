import { test, expect } from '@playwright/test';

test.setTimeout(90000);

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
}

test('two peers play the same room challenge and exchange scores', async ({ browser }) => {
  test.skip(process.env.ROOM_TEST !== '1', 'Set ROOM_TEST=1 to exercise public Trystero signalling.');
  const hostCtx = await browser.newContext();
  const peerCtx = await browser.newContext();
  const host = await hostCtx.newPage();
  const peer = await peerCtx.newPage();

  await host.goto('/?room=P2PTEST&host=1&topic=int&tier=novice&kind=mc&n=2&seed=42');
  await host.waitForFunction(() => window.PM && PM.net && PM.net.status === 'waiting');
  await peer.goto('/?room=P2PTEST');
  await peer.waitForFunction(() => window.PM && PM.net && PM.net.status === 'joining');

  await host.waitForFunction(() => PM.net.status === 'playing', null, { timeout: 60000 });
  await peer.waitForFunction(() => PM.net.status === 'playing', null, { timeout: 60000 });

  await answerCurrent(host);
  await answerCurrent(host);
  await answerCurrent(peer);
  await answerCurrent(peer);
  await host.waitForFunction(() => PM.challengeInfo().done);
  await peer.waitForFunction(() => PM.challengeInfo().done);
  await host.waitForFunction(() => PM.net.peerScore() !== null, null, { timeout: 15000 });
  await peer.waitForFunction(() => PM.net.peerScore() !== null, null, { timeout: 15000 });

  const hostScore = await host.evaluate(() => PM.net.peerScore());
  const peerScore = await peer.evaluate(() => PM.net.peerScore());
  expect(hostScore.correct).toBe(2);
  expect(peerScore.correct).toBe(2);

  await host.screenshot({ path: 'test-results/room-result.png', fullPage: true });
  await hostCtx.close();
  await peerCtx.close();
});
