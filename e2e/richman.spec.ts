import { test, expect, Page } from '@playwright/test';

// Simulated-human tests for Richman (大富翁).
// Framework per scenario: 输入 (simulated click/host action) -> 预期 -> 实际 (game state).
// Deterministic setup via window.__RM hooks, all seats human so AI never interferes.

const URL = process.env.RICH_URL || '/games/richman/';

async function start(page: Page) {
  await page.goto(URL);
  await page.waitForTimeout(500);
  await page.click('#btn-solo');
  await page.evaluate(() => {
    const R = (window as any).__RM;
    R.newGame([0, 1, 2, 3]);
    const s = R.state;
    s.taxMan = s.thief = s.dog = s.landGod = s.wealthGod = -999;
    s.turn = 0; s.phase = 'roll'; s.winner = null;
    s.players.forEach((p: any) => { p.god = null; p.jail = 0; p.bankrupt = false; p.turtle = false; p.stay = false; });
  });
}
const st = (page: Page) => page.evaluate(() => {
  const s = (window as any).__RM.state;
  return {
    phase: s.phase, turn: s.turn, diceSeq: s.lastDice ? s.lastDice.seq : 0,
    players: s.players.map((p: any) => ({ money: p.money, jail: p.jail, bankrupt: p.bankrupt, cards: [...p.cards], coupons: p.coupons, pos: p.pos })),
    owners: { ...s.owners }, houses: { ...s.houses },
  };
});

test('double-click roll moves only once; jail double-click deducts one day', async ({ page }) => {
  await start(page);
  // 输入: hostRoll 连点两次 -> 预期: 只掷一次, phase 立即离开 roll
  await page.evaluate(() => { const R = (window as any).__RM; R.hostRoll(0, 1); R.hostRoll(0, 1); R.hostRoll(0, 1); });
  let s = await st(page);
  expect(s.diceSeq).toBe(1); expect(s.phase).toBe('moving');
  // 输入: 监狱中连点 -> 预期: 只扣 1 天
  await start(page);
  await page.evaluate(() => { const R = (window as any).__RM; R.state.players[0].jail = 3; R.hostRoll(0, 1); R.hostRoll(0, 1); });
  s = await st(page);
  expect(s.players[0].jail).toBe(2);
});

test('bankruptcy payment is capped at cash on hand', async ({ page }) => {
  await start(page);
  // 输入: 玩家只有 100, 付 500 给房主 -> 预期: 房主只收到 100, 玩家清零破产, 不为负
  await page.evaluate(() => {
    const R = (window as any).__RM, s = R.state;
    s.players[0].money = 100; s.players[1].money = 1000;
    R.pay(s.players[0], 500, s.players[1]);
  });
  const s = await st(page);
  expect(s.players[0].money).toBe(0); expect(s.players[0].bankrupt).toBe(true);
  expect(s.players[1].money).toBe(1100);
});

test('land god does not seize land after rent bankrupts player', async ({ page }) => {
  await start(page);
  // 输入: 土地公上身踩到别人高租金地, 付租破产 -> 预期: 不霸占, 原房主不变
  const idx = await page.evaluate(() => {
    const R = (window as any).__RM, s = R.state;
    let best = -1, price = -1;
    R.TILES.forEach((t: any, i: number) => { if (t.type === 'land' && t.price > price) { price = t.price; best = i; } });
    const p = s.players[0];
    p.pos = best; p.money = 10; p.god = 'land'; p.godTurns = 5;
    s.owners[best] = 1; s.houses[best] = 3;
    R.landOn(p);
    return best;
  });
  const s = await st(page);
  expect(s.players[0].bankrupt).toBe(true);
  expect(s.owners[idx]).toBe(1);
});

test('trap/dog cards reject self and bankrupt targets without consuming; turtle on self works', async ({ page }) => {
  await start(page);
  // 输入: 陷害卡对自己 -> 预期: 无效, 卡保留, 不进监狱
  await page.evaluate(() => {
    const R = (window as any).__RM, s = R.state;
    s.players[0].cards = ['trap', 'dog', 'turtle'];
    R.hostUseCard(0, 0, 0, 0);
  });
  let s = await st(page);
  expect(s.players[0].cards).toEqual(['trap', 'dog', 'turtle']); expect(s.players[0].jail).toBe(0);
  // 输入: 恶狗卡对已破产者 -> 预期: 无效, 卡保留
  await page.evaluate(() => {
    const R = (window as any).__RM, s = R.state;
    s.players[1].bankrupt = true;
    R.hostUseCard(0, 1, 0, 1);
  });
  s = await st(page);
  expect(s.players[0].cards).toEqual(['trap', 'dog', 'turtle']);
  // 输入: 乌龟卡对自己 (设计功能) -> 预期: 生效并消耗
  await page.evaluate(() => { const R = (window as any).__RM; R.hostUseCard(0, 2, -1, 0); });
  s = await st(page);
  expect(s.players[0].cards).toEqual(['trap', 'dog']);
});

test('build is capped at 3 houses', async ({ page }) => {
  await start(page);
  // 输入: 已有 3 栋还点盖房 -> 预期: 仍是 3 栋, 不扣钱
  const idx = await page.evaluate(() => {
    const R = (window as any).__RM, s = R.state;
    const i = R.TILES.findIndex((t: any) => t.type === 'land');
    s.owners[i] = 0; s.houses[i] = 3; s.players[0].money = 50000;
    s.phase = 'build'; s.pending = { seat: 0, tile: i };
    R.hostDecide(0, true);
    return i;
  });
  const s = await st(page);
  expect(s.houses[idx]).toBe(3); expect(s.players[0].money).toBe(50000);
});

test('shop: cannot afford keeps shop phase and turn', async ({ page }) => {
  await start(page);
  // 输入: 点券 0 点买乌龟卡 (30 点券) -> 预期: 还在道具屋, 回合不推进, 没拿到卡
  await page.evaluate(() => {
    const R = (window as any).__RM, s = R.state;
    s.players[0].coupons = 0; s.players[0].cards = [];
    s.phase = 'shop'; s.pending = { seat: 0, tile: s.players[0].pos };
    R.hostShopBuy(0, 'turtle');
  });
  let s = await st(page);
  expect(s.phase).toBe('shop'); expect(s.turn).toBe(0); expect(s.players[0].cards).toEqual([]);
  // 输入: 点离开 (null) -> 预期: 正常结束道具屋
  await page.evaluate(() => (window as any).__RM.hostShopBuy(0, null));
  s = await st(page);
  expect(s.phase).toBe('moving');
});
