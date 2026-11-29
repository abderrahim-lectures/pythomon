import { test, expect } from '@playwright/test';

test.setTimeout(90000);

test('two peers join a host-refereed versus battle', async ({ browser }) => {
  test.skip(process.env.NETBATTLE_TEST !== '1', 'Set NETBATTLE_TEST=1 to exercise public Trystero signalling.');
  const hostCtx = await browser.newContext();
  const peerCtx = await browser.newContext();
  const host = await hostCtx.newPage();
  const peer = await peerCtx.newPage();

  await host.goto('/?room=NBTEST&host=1&mode=versus');
  await host.waitForFunction(() => window.PM && PM.netbattle && PM.netbattle.info() && PM.netbattle.info().status === 'playing');
  await peer.goto('/?room=NBTEST&mode=versus');
  await peer.waitForFunction(() => window.PM && PM.netbattle && PM.netbattle.info() && PM.netbattle.info().status === 'playing', null, { timeout: 60000 });
  await host.waitForFunction(() => PM.netbattle.info().state && PM.netbattle.info().state.turn === 0, null, { timeout: 60000 });

  const state = await host.evaluate(() => PM.netbattle.info().state);
  expect(state.p1.party).toHaveLength(3);
  expect(state.p2.party).toHaveLength(3);
  expect(state.turn).toBe(0);

  await host.waitForFunction(() => !!PM.ui.menu, null, { timeout: 15000 });
  await host.keyboard.press('Enter'); // FIGHT
  await host.waitForFunction(() => !!PM.ui.menu);
  await host.keyboard.press('Enter'); // TAP
  await host.waitForFunction(() => PM.pc.active);
  expect(await host.evaluate(() => PM.pc.inspect().title)).toContain('P1');

  await host.keyboard.press('Escape');
  await host.waitForFunction(() => !PM.pc.active);
  await hostCtx.close();
  await peerCtx.close();
});
