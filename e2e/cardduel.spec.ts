import { test, expect, Page } from '@playwright/test';

// Card Duel rule regression tests.
// Framework per scenario: 输入 (engine call with set-up state) -> 预期 -> 实际 (game state).
// Deterministic setup via window.__CD hook; host is the acting player unless noted.

const URL = process.env.CARD_URL || '/games/cardduel/';

async function start(page: Page) {
  await page.goto(URL);
  await page.waitForTimeout(500);
  await page.click('#btn-solo-ai');
  await page.waitForTimeout(300);
}
// Reset to a clean deterministic position, then apply overrides.
async function setup(page: Page, o: any = {}) {
  await page.evaluate((o) => {
    const s = (window as any).__CD.state;
    s.turn = 'host'; s.winner = null;
    s.classes = { host: o.hostClass || 'mage', guest: 'priest' };
    s.hands = { host: o.hand || [], guest: o.oppHand || [] };
    s.decks = { host: o.deck || ['knight','knight','knight','knight','knight'], guest: o.oppDeck || ['knight','knight','knight'] };
    s.discards = { host: o.discard || [], guest: [] };
    s.energy = { host: o.energy ?? 10, guest: 10 };
    s.hp = { host: o.hp ?? 30, guest: o.oppHp ?? 30 };
    s.shield = { host: 0, guest: 0 };
    s.weapons = { host: o.weapon || null, guest: null };
    s.heroAttacked = { host: false, guest: false };
    s.heroPowerUsed = { host: false, guest: false };
    const minion = (m: any) => m && ({ cardId: m[0], atk: m[1], hp: m[2], maxHp: m[3] ?? m[2], canAttack: !!m[4], taunt: !!m[5] });
    s.board = {
      host: (o.board || [null,null,null,null]).map(minion),
      guest: (o.oppBoard || [null,null,null,null]).map(minion),
    };
    s.log = [];
  }, o);
}
const st = (page: Page) => page.evaluate(() => {
  const s = (window as any).__CD.state;
  return JSON.parse(JSON.stringify({
    hand: s.hands.host, oppHand: s.hands.guest, energy: s.energy.host,
    hp: s.hp, board: s.board, discard: s.discards.host, deck: s.decks.host,
    weapon: s.weapons.host, heroAttacked: s.heroAttacked.host,
    powerUsed: s.heroPowerUsed.host, log: s.log,
  }));
});
const play = (page: Page, idx: number, target?: any) =>
  page.evaluate(([i, t]) => (window as any).__CD.hostPlayCard('host', i, t), [idx, target] as any);

test('invalid destroy/poly targets consume nothing', async ({ page }) => {
  await start(page);
  // 输入: 暗言术·痛 打攻6食人魔 -> 预期: 牌/能量不扣, 目标无伤
  await setup(page, { hand: ['pain'], oppBoard: [['ogre',6,7],null,null,null] });
  await play(page, 0, { side: 'minion', role: 'guest', index: 0 });
  let s = await st(page);
  expect(s.hand).toEqual(['pain']); expect(s.energy).toBe(10); expect(s.board.guest[0].hp).toBe(7);
  // 输入: 暗言术·灭 打攻2 -> 预期: 同样不消耗
  await setup(page, { hand: ['death'], oppBoard: [['knight',2,4],null,null,null] });
  await play(page, 0, { side: 'minion', role: 'guest', index: 0 });
  s = await st(page); expect(s.hand).toEqual(['death']); expect(s.energy).toBe(10);
  // 输入: 暗言术·痛 打攻2 (合法) -> 预期: 消灭, 扣2能量
  await setup(page, { hand: ['pain'], oppBoard: [['knight',2,4],null,null,null] });
  await play(page, 0, { side: 'minion', role: 'guest', index: 0 });
  s = await st(page); expect(s.board.guest[0]).toBeNull(); expect(s.energy).toBe(8); expect(s.hand).toEqual([]);
  // 输入: 变形术打空位 / 打自己随从 -> 预期: 不消耗
  await setup(page, { hand: ['polymorph'] });
  await play(page, 0, { side: 'minion', role: 'guest', index: 0 });
  s = await st(page); expect(s.hand).toEqual(['polymorph']); expect(s.energy).toBe(10);
  await setup(page, { hand: ['polymorph'], board: [['knight',3,4],null,null,null] });
  await play(page, 0, { side: 'minion', role: 'host', index: 0 });
  s = await st(page); expect(s.hand).toEqual(['polymorph']); expect(s.board.host[0].cardId).toBe('knight');
});

test('priest heal on full target consumes nothing', async ({ page }) => {
  await start(page);
  // 输入: 牧师治疗满血英雄 -> 预期: 技能/能量不消耗
  await setup(page, { hostClass: 'priest', hp: 30 });
  await page.evaluate(() => (window as any).__CD.hostHeroPower('host', { side: 'hero', role: 'host' }));
  let s = await st(page); expect(s.powerUsed).toBe(false); expect(s.energy).toBe(10);
  // 输入: 治疗满血随从 -> 预期: 不消耗
  await setup(page, { hostClass: 'priest', board: [['knight',3,4,4],null,null,null] });
  await page.evaluate(() => (window as any).__CD.hostHeroPower('host', { side: 'minion', role: 'host', index: 0 }));
  s = await st(page); expect(s.powerUsed).toBe(false); expect(s.energy).toBe(10);
  // 输入: 治疗受伤英雄 -> 预期: 回2, 扣2能量, 技能已用
  await setup(page, { hostClass: 'priest', hp: 25 });
  await page.evaluate(() => (window as any).__CD.hostHeroPower('host', { side: 'hero', role: 'host' }));
  s = await st(page); expect(s.hp.host).toBe(27); expect(s.energy).toBe(8); expect(s.powerUsed).toBe(true);
});

test('hand limit 10: draw and copy burn the excess', async ({ page }) => {
  await start(page);
  // 输入: 10张手牌(含奥术智慧)摸2 -> 预期: 上限10, 多1张烧掉有日志
  await setup(page, { hand: ['wisdom',...Array(9).fill('knight')] });
  await play(page, 0);
  let s = await st(page);
  expect(s.hand.length).toBe(10);
  expect(s.log.some((l: string) => l.includes('烧掉'))).toBe(true);
  // 输入: 10张手牌(含思维窃取)复制2 -> 预期: 不超10
  await setup(page, { hand: ['thoughtsteal',...Array(9).fill('knight')] });
  await play(page, 0);
  s = await st(page); expect(s.hand.length).toBe(10);
});

test('empty deck: no redraw-self loop, no hang when all empty', async ({ page }) => {
  await start(page);
  // 输入: 牌库空/弃牌1张, 奥术智慧摸2 -> 预期: 摸到弃牌那张, 不会把刚打出的智慧摸回来
  await setup(page, { hand: ['wisdom'], deck: [], discard: ['knight'] });
  await play(page, 0);
  let s = await st(page);
  expect(s.hand).toEqual(['knight']); expect(s.discard).toEqual(['wisdom']);
  // 输入: 牌库+弃牌全空, 奥术智慧 -> 预期: 摸不到牌, 不卡死, 智慧进弃牌
  await setup(page, { hand: ['wisdom'], deck: [], discard: [] });
  await play(page, 0);
  s = await st(page); expect(s.hand).toEqual([]); expect(s.discard).toEqual(['wisdom']);
});

test('attacking empty slot consumes nothing', async ({ page }) => {
  await start(page);
  // 输入: 随从攻击空槽位 -> 预期: 攻击次数保留
  await setup(page, { board: [['knight',3,4,4,true],null,null,null] });
  await page.evaluate(() => (window as any).__CD.hostAttack('host',
    { side: 'minion', index: 0 }, { side: 'minion', role: 'guest', index: 0 }));
  let s = await st(page); expect(s.board.host[0].canAttack).toBe(true);
  // 输入: 英雄持武器攻击空槽位 -> 预期: 耐久/攻击次数保留
  await setup(page, { weapon: { cardId: 'axe', atk: 3, dur: 2 } });
  await page.evaluate(() => (window as any).__CD.hostAttack('host',
    { side: 'hero' }, { side: 'minion', role: 'guest', index: 1 }));
  s = await st(page); expect(s.weapon.dur).toBe(2); expect(s.heroAttacked).toBe(false);
});

test('fireball cannot target own hero (engine matches UI)', async ({ page }) => {
  await start(page);
  // 输入: 火球打自己英雄 -> 预期: 不消耗, 自己不掉血
  await setup(page, { hand: ['fireball'] });
  await play(page, 0, { side: 'hero', role: 'host' });
  let s = await st(page);
  expect(s.hand).toEqual(['fireball']); expect(s.energy).toBe(10); expect(s.hp.host).toBe(30);
  // 输入: 火球打对方英雄 -> 预期: 6点伤害, 扣4能量
  await setup(page, { hand: ['fireball'] });
  await play(page, 0, { side: 'hero', role: 'guest' });
  s = await st(page); expect(s.hp.guest).toBe(24); expect(s.energy).toBe(6);
  // 输入: 火球打空随从位 -> 预期: 不消耗
  await setup(page, { hand: ['fireball'] });
  await play(page, 0, { side: 'minion', role: 'guest', index: 0 });
  s = await st(page); expect(s.hand).toEqual(['fireball']); expect(s.energy).toBe(10);
});
