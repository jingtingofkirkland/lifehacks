import { test, expect, Page } from '@playwright/test';

// Simulated-human tests for the side-scroller (横版大冒险).
// Framework per scenario: 输入 (simulated keyboard/touch) -> 预期 -> 实际 (game state).
// Deterministic setup via window.__MARIO debug hook, then real inputs.

const URL = process.env.MARIO_URL || '/games/mario/';

async function startSolo(page: Page) {
  await page.goto(URL);
  await page.waitForTimeout(500);
  await page.click('#btn-solo');
  await page.waitForTimeout(400); // land on the ground
}
async function place(page: Page, o: any) {
  await page.evaluate((o) => {
    const p = (window as any).__MARIO.player;
    Object.assign(p, { vx: 0, vy: 0, big: false, star: 0, dead: 0 }, o);
  }, o);
}
const state = (page: Page) => page.evaluate(() => {
  const p = (window as any).__MARIO.player;
  return { x: Math.round(p.x), y: Math.round(p.y), vx: p.vx, vy: Math.round(p.vy * 10) / 10,
           grounded: p.grounded, lives: p.lives };
});

test('pit far wall is solid: falling against it does not clip inside ground', async ({ page }) => {
  await startSolo(page);
  // First pit spans x 900..1050; far ground segment starts at x=1050.
  // 输入: inside the pit, feet well below ground top, hold Right into the wall
  // 预期: blocked at x = 1050 - width(34) = 1016, slides down the wall, never inside
  await place(page, { x: 1000, y: 60, vy: 2, lives: 3 });
  await page.keyboard.down('ArrowRight');
  let maxX = 0;
  for (let i = 0; i < 12; i++) {
    await page.waitForTimeout(50);
    const s = await state(page);
    if (s.y > 0) maxX = Math.max(maxX, s.x); // ignore post-death respawn
  }
  await page.keyboard.up('ArrowRight');
  expect(maxX).toBeLessThanOrEqual(1016);
  // and the fall still costs a life normally (respawn at start)
  await page.waitForTimeout(600);
  const s = await state(page);
  expect(s.lives).toBe(2);
});

test('pit near wall is solid from the other side', async ({ page }) => {
  await startSolo(page);
  // 输入: inside the pit just right of the near segment (ends x=900), hold Left
  // 预期: blocked at x = 900, does not enter the ground segment
  await place(page, { x: 920, y: 60, vy: 2, lives: 3 });
  await page.keyboard.down('ArrowLeft');
  let minX = 99999;
  for (let i = 0; i < 10; i++) {
    await page.waitForTimeout(50);
    const s = await state(page);
    if (s.y > 0) minX = Math.min(minX, s.x);
  }
  await page.keyboard.up('ArrowLeft');
  expect(minX).toBeGreaterThanOrEqual(900);
});

test('landing on the far edge still works (forgiving ledge)', async ({ page }) => {
  await startSolo(page);
  // 输入: falling just above the far edge, drifting right
  // 预期: lands on top (y = -44, grounded), does not slide into the pit
  await place(page, { x: 1024, y: -90, vy: 4, lives: 3 });
  await page.keyboard.down('ArrowRight');
  await page.waitForTimeout(700);
  await page.keyboard.up('ArrowRight');
  const s = await state(page);
  expect(s.grounded).toBe(true);
  expect(s.y).toBe(-44);
  expect(s.lives).toBe(3);
});

test('blur clears held keys: character stops', async ({ page }) => {
  await startSolo(page);
  await place(page, { x: 200, y: -44, lives: 3 });
  // 输入: hold Right, then window loses focus (keyup swallowed)
  // 预期: movement stops instead of running on
  await page.keyboard.down('ArrowRight');
  await page.waitForTimeout(300);
  const moving = await state(page);
  expect(moving.x).toBeGreaterThan(200);
  await page.evaluate(() => window.dispatchEvent(new Event('blur')));
  await page.waitForTimeout(120);
  const stoppedAt = (await state(page)).x;
  await page.waitForTimeout(500);
  const later = await state(page);
  await page.keyboard.up('ArrowRight');
  expect(Math.abs(later.x - stoppedAt)).toBeLessThanOrEqual(1);
  expect(later.vx).toBe(0);
});

test('visibilitychange to hidden clears held keys (incl. touch)', async ({ page }) => {
  await startSolo(page);
  await place(page, { x: 200, y: -44, lives: 3 });
  // 输入: touch-hold the right button, then app goes to background
  // 预期: movement stops
  await page.evaluate(() => {
    document.querySelector('#btn-r')!.dispatchEvent(
      new PointerEvent('pointerdown', { bubbles: true, pointerId: 1 }));
  });
  await page.waitForTimeout(300);
  expect((await state(page)).x).toBeGreaterThan(200);
  await page.evaluate(() => {
    Object.defineProperty(document, 'hidden', { value: true, configurable: true });
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await page.waitForTimeout(120);
  const stoppedAt = (await state(page)).x;
  await page.waitForTimeout(500);
  const later = await state(page);
  expect(Math.abs(later.x - stoppedAt)).toBeLessThanOrEqual(1);
  expect(later.vx).toBe(0);
});
