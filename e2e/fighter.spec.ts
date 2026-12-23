import { test, expect, Page } from '@playwright/test';

// Simulated-human battle tests for Z vs A fighter.
// Framework per scenario: 输入 (simulated keyboard/mouse/attack) -> 预期 -> 实际 (game state).
// Deterministic setup via window.__FIGHT debug hooks (AI off, positions/HP/energy set),
// then real inputs are simulated and outcomes asserted.

const URL = process.env.FIGHTER_URL || '/games/fighter/';

async function startSolo(page: Page) {
  await page.goto(URL);
  await page.waitForTimeout(600);
  await page.click('#btn-solo');
  await page.evaluate(() => (window as any).__FIGHT.setAI(false));
}
async function setup(page: Page, o: any = {}) {
  await page.evaluate((o) => {
    const F = (window as any).__FIGHT;
    F.setCountdown(0);
    Object.assign(F.me, { x: o.mx ?? 300, y: 380, vx: 0, vy: 0, hp: o.mhp ?? 100, energy: o.men ?? 30, state: 'idle', stateT: 0, grounded: true, burst: 0, blocking: false, crouching: false, dashT: 0 });
    Object.assign(F.foe, { x: o.fx ?? 380, y: 380, vx: 0, vy: 0, hp: o.fhp ?? 100, energy: o.fen ?? 30, state: 'idle', stateT: 0, grounded: true, burst: 0, blocking: false, crouching: false, dashT: 0 });
    F.combo.n = 0; F.combo.who = ''; F.combo.t = 0;
  }, o);
}
const state = (page: Page) => page.evaluate(() => {
  const F = (window as any).__FIGHT;
  return {
    me: { x: Math.round(F.me.x), hp: F.me.hp, en: Math.round(F.me.energy), state: F.me.state, grounded: F.me.grounded, face: F.me.face, burst: F.me.burst > 0 },
    foe: { x: Math.round(F.foe.x), hp: F.foe.hp, en: Math.round(F.foe.energy), state: F.foe.state },
    combo: F.combo.n, over: F.over, proj: F.projectiles.map((p: any) => ({ ultra: !!p.ultra, dmg: p.dmg })),
  };
});
const attack = (page: Page, kind: string) =>
  page.evaluate((k) => { const F = (window as any).__FIGHT; F.attack(F.me, F.foe, k); }, kind);

test('countdown lock, basic hits, energy', async ({ page }) => {
  await startSolo(page);
  // 输入: attack during 3-2-1 -> 预期: still idle
  await attack(page, 'punch');
  expect((await state(page)).me.state).toBe('idle');
  // 输入: close punch -> 预期: foe -6, combo 1, energy +8/+5
  await setup(page); await attack(page, 'punch'); await page.waitForTimeout(350);
  let s = await state(page);
  expect(s.foe.hp).toBe(94); expect(s.combo).toBe(1); expect(s.me.en).toBe(38); expect(s.foe.en).toBe(35);
  // 输入: far punch -> 预期: whiff, no damage
  await setup(page, { fx: 700 }); await attack(page, 'punch'); await page.waitForTimeout(350);
  expect((await state(page)).foe.hp).toBe(100);
  // 输入: kick -> 预期: -10
  await setup(page); await attack(page, 'kick'); await page.waitForTimeout(450);
  expect((await state(page)).foe.hp).toBe(90);
});

test('combo: true combo counts, recovered opponent resets', async ({ page }) => {
  await startSolo(page);
  // 输入: punch, 300ms later punch (foe still in hitstun, input buffered)
  // 预期: both land, combo 2
  await setup(page); await attack(page, 'punch'); await page.waitForTimeout(300);
  await page.evaluate(() => { const F = (window as any).__FIGHT; F.foe.x = F.me.x + 80; F.attack(F.me, F.foe, 'punch'); });
  await page.waitForTimeout(400);
  let s = await state(page); expect(s.foe.hp).toBe(88); expect(s.combo).toBe(2);
  // 输入: punch, wait 1.8s (recovered), punch -> 预期: combo resets to 1
  await setup(page); await attack(page, 'punch'); await page.waitForTimeout(1800);
  await page.evaluate(() => { const F = (window as any).__FIGHT; F.foe.x = F.me.x + 80; F.attack(F.me, F.foe, 'punch'); });
  await page.waitForTimeout(400);
  s = await state(page); expect(s.combo).toBe(1);
});

test('specials: wave, whirl energy, insufficient energy', async ({ page }) => {
  await startSolo(page);
  await setup(page, { fx: 600 }); await attack(page, 'special'); await page.waitForTimeout(900);
  let s = await state(page); expect(s.me.en).toBe(20); expect(s.foe.hp).toBe(86);
  await setup(page, { men: 5 }); await attack(page, 'special'); await page.waitForTimeout(200);
  s = await state(page); expect(s.proj.length).toBe(0); expect(s.me.en).toBe(5);
  // whirl multi-hit must not refund more energy than it costs
  await setup(page, { men: 50 }); await attack(page, 'whirl'); await page.waitForTimeout(800);
  s = await state(page); expect(s.me.en).toBe(35); expect(s.foe.hp).toBeLessThan(100);
});

test('crouch moves, block chip + no slide, KO and restart', async ({ page }) => {
  await startSolo(page);
  await setup(page);
  await page.evaluate(() => { const F = (window as any).__FIGHT; F.me.crouching = true; F.attack(F.me, F.foe, 'kick'); });
  await page.waitForTimeout(500); expect((await state(page)).foe.hp).toBe(92); // sweep
  await setup(page);
  await page.keyboard.down('ArrowDown'); await page.keyboard.press('j'); await page.waitForTimeout(350);
  expect((await state(page)).foe.hp).toBe(95); // simultaneous crouch+punch = low punch
  await page.keyboard.up('ArrowDown');
  // 输入: hold down+back while foe punches -> 预期: chip -1, no combo, no sliding
  await setup(page);
  await page.keyboard.down('ArrowDown'); await page.keyboard.down('ArrowLeft'); await page.waitForTimeout(200);
  await page.evaluate(() => { const F = (window as any).__FIGHT; F.attack(F.foe, F.me, 'punch'); });
  await page.waitForTimeout(350);
  let s = await state(page); expect(s.me.hp).toBe(99); expect(s.combo).toBe(0); expect(s.me.x).toBe(300);
  await page.keyboard.up('ArrowDown'); await page.keyboard.up('ArrowLeft');
  // KO -> again -> reset
  await setup(page, { fhp: 5 }); await attack(page, 'kick'); await page.waitForTimeout(500);
  s = await state(page); expect(s.foe.hp).toBe(0); expect(s.over).toBe(true);
  await expect(page.locator('#btn-again')).toBeVisible();
  await page.click('#btn-again'); await page.waitForTimeout(300);
  s = await state(page); expect(s.me.hp).toBe(100); expect(s.foe.hp).toBe(100); expect(s.over).toBe(false);
});

test('simulated human inputs: move, jump, dash, command wave, touch button', async ({ page }) => {
  await startSolo(page);
  await setup(page, { fx: 700 });
  await page.keyboard.down('ArrowRight'); await page.waitForTimeout(500); await page.keyboard.up('ArrowRight');
  expect((await state(page)).me.x).toBeGreaterThan(340);
  await page.keyboard.down('ArrowUp'); await page.waitForTimeout(200); await page.keyboard.up('ArrowUp');
  expect((await state(page)).me.grounded).toBe(false);
  await page.waitForTimeout(900); expect((await state(page)).me.grounded).toBe(true);
  // double-tap forward = dash (holding forward alone must not dash)
  await setup(page, { fx: 750 });
  await page.keyboard.down('ArrowRight'); await page.waitForTimeout(80); await page.keyboard.up('ArrowRight');
  await page.waitForTimeout(80);
  await page.keyboard.down('ArrowRight'); await page.waitForTimeout(300); await page.keyboard.up('ArrowRight');
  expect((await state(page)).me.x).toBeGreaterThan(400);
  // down-forward + punch = wave
  await setup(page, { fx: 650, men: 50 });
  await page.keyboard.down('ArrowDown'); await page.waitForTimeout(120);
  await page.keyboard.down('ArrowRight'); await page.waitForTimeout(120);
  await page.keyboard.press('j');
  await page.keyboard.up('ArrowDown'); await page.keyboard.up('ArrowRight');
  await page.waitForTimeout(250);
  expect((await state(page)).proj.length).toBe(1);
  // touch/mouse punch button
  await setup(page);
  const box = await page.evaluate(() => { const r = document.querySelector('[data-k=punch]')!.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; });
  await page.mouse.click(box.x, box.y); await page.waitForTimeout(400);
  expect((await state(page)).foe.hp).toBe(94);
});

test('burst at full energy, facing flip, corner clamp, replay log', async ({ page }) => {
  await startSolo(page);
  await setup(page, { men: 96 }); await attack(page, 'punch'); await page.waitForTimeout(350);
  expect((await state(page)).me.burst).toBe(true);
  await setup(page, { mx: 500, fx: 380 }); await page.waitForTimeout(200);
  expect((await state(page)).me.face).toBe(-1);
  await setup(page, { mx: 840, fx: 200 });
  await page.keyboard.down('ArrowRight'); await page.waitForTimeout(600); await page.keyboard.up('ArrowRight');
  expect((await state(page)).me.x).toBeLessThanOrEqual(855);
  const log = await page.evaluate(() => (window as any).__FIGHT.log());
  expect(log.events.some((e: any) => e.type === 'start')).toBe(true);
  expect(log.events.some((e: any) => e.type === 'attack')).toBe(true);
});

test('energy economy: burst skill cost, blocked/whirl gains', async ({ page }) => {
  await startSolo(page);
  // 输入: energy 96 punch -> reaches 100 -> 预期: burst auto-starts (no ultra move exists)
  await setup(page, { men: 96 }); await attack(page, 'punch'); await page.waitForTimeout(400);
  let s = await state(page); expect(s.me.burst).toBe(true);
  // burst whirl: double damage actually applied, costs burst time, defender gains only 2/tick
  await setup(page, { men: 100, fen: 0 });
  await page.evaluate(() => { (window as any).__FIGHT.me.burst = 600; });
  await attack(page, 'whirl'); await page.waitForTimeout(800);
  s = await state(page); expect(s.foe.hp).toBe(60); expect(s.foe.en).toBe(8); expect(s.me.en).toBeLessThan(80);
  // blocked punch: attacker gains only 2 (no safe energy farming), defender +5
  await setup(page, { men: 0, fen: 0 });
  await page.keyboard.down('ArrowDown'); await page.keyboard.down('ArrowLeft'); await page.waitForTimeout(200);
  await page.evaluate(() => { const F = (window as any).__FIGHT; F.attack(F.foe, F.me, 'punch'); });
  await page.waitForTimeout(400);
  s = await state(page); expect(s.me.hp).toBe(99); expect(s.me.en).toBe(5); expect(s.foe.en).toBe(2);
  await page.keyboard.up('ArrowDown'); await page.keyboard.up('ArrowLeft');
  // whiff gives no energy
  await setup(page, { fx: 700, men: 10, fen: 0 }); await attack(page, 'punch'); await page.waitForTimeout(400);
  s = await state(page); expect(s.me.en).toBe(10); expect(s.foe.en).toBe(0);
});

test('corner: command skill tried with insufficient energy falls back to basic', async ({ page }) => {
  await startSolo(page);
  // 输入: energy 9, down-forward + punch (wave costs 10) -> 预期: punch still comes out and lands
  await setup(page, { men: 9 });
  await page.keyboard.down('ArrowDown'); await page.waitForTimeout(100);
  await page.keyboard.down('ArrowRight'); await page.waitForTimeout(100);
  await page.keyboard.press('j');
  await page.keyboard.up('ArrowDown'); await page.keyboard.up('ArrowRight');
  await page.waitForTimeout(400);
  let s = await state(page); expect(s.foe.hp).toBe(94); expect(s.proj.length).toBe(0);
  // 输入: energy 14, down-back + kick (whirl costs 15) -> 预期: kick lands
  await setup(page, { men: 14 });
  await page.keyboard.down('ArrowDown'); await page.waitForTimeout(100);
  await page.keyboard.down('ArrowLeft'); await page.waitForTimeout(100);
  await page.keyboard.press('k');
  await page.keyboard.up('ArrowDown'); await page.keyboard.up('ArrowLeft');
  await page.waitForTimeout(500);
  s = await state(page); expect(s.foe.hp).toBe(90);
  // exact cost still casts
  await setup(page, { men: 10, fx: 650 }); await attack(page, 'special'); await page.waitForTimeout(300);
  s = await state(page); expect(s.me.en).toBe(0); expect(s.proj.length).toBe(1);
});
