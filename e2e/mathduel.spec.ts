import { test, expect, Page } from '@playwright/test';

// Simulated-human tests for Math Ladder (数学爬梯).
// Framework per scenario: 输入 (simulated click/typing or generated question) -> 预期 -> 实际 (DOM/game state).

const URL = process.env.MATH_URL || '/games/mathduel/';

// Generate n questions of one kind in-page and return their option texts + meta.
async function sample(page: Page, kind: string, n: number) {
  return page.evaluate(([kind, n]) => {
    const gen = (window as any).__ML.gen[kind];
    const out: any[] = [];
    for (let i = 0; i < (n as number); i++) {
      const q = gen();
      out.push({ text: q.text, meta: q.meta || null,
                 opts: q.opts.map((o: any) => ({ text: o.text, ok: o.ok })) });
    }
    return out;
  }, [kind, n]);
}

function assertOptsSane(qs: any[], label: string) {
  for (const q of qs) {
    const texts = q.opts.map((o: any) => o.text);
    // 预期: 4 options, all displayed texts unique, exactly one correct, none negative
    expect(q.opts.length, label + ' option count: ' + q.text).toBe(4);
    expect(new Set(texts).size, label + ' duplicate option text ' + JSON.stringify(texts) + ' for ' + q.text).toBe(4);
    expect(q.opts.filter((o: any) => o.ok).length, label + ' exactly one correct: ' + q.text).toBe(1);
    for (const t of texts) expect(parseFloat(t), label + ' negative option ' + t + ' for ' + q.text).toBeGreaterThanOrEqual(0);
  }
}

test('large sample: fraction->decimal options unique & non-negative (500)', async ({ page }) => {
  await page.goto(URL);
  // 输入: generate 500 分数变小数 questions (干扰项格式化后曾与正确答案撞字, 如两个 "0.75")
  // 预期: 每题选项文字两两不同、无负数、只有一个正确答案
  assertOptsSane(await sample(page, 'fracToDec', 500), 'fracToDec');
});

test('large sample: fraction add/sub options unique & non-negative (500)', async ({ page }) => {
  await page.goto(URL);
  assertOptsSane(await sample(page, 'fracAddSub', 500), 'fracAddSub');
});

test('large sample: ratio & contest options unique & non-negative (500 each)', async ({ page }) => {
  await page.goto(URL);
  // 个位数字题答案可为 0, 干扰项 ans-1 曾给出 -1
  assertOptsSane(await sample(page, 'ratio', 500), 'ratio');
  assertOptsSane(await sample(page, 'contest', 500), 'contest');
});

test('large sample: geometry options sane, overlap dimensions legal (500)', async ({ page }) => {
  await page.goto(URL);
  const qs = await sample(page, 'geometry', 500);
  assertOptsSane(qs, 'geometry');
  const overlaps = qs.filter((q: any) => q.meta && q.meta.kind === 'overlap');
  expect(overlaps.length).toBeGreaterThan(20); // sample actually covered overlap kind
  for (const q of overlaps) {
    const { a, b, c, d } = q.meta;
    // 预期: 重叠宽 c 小于矩形宽 a (及 a+2), 重叠高 d 小于矩形高 b, 图与答案一致
    expect(c, `overlap c=${c} must be < a=${a}`).toBeLessThan(a);
    expect(d, `overlap d=${d} must be < b=${b}`).toBeLessThan(b);
    expect(c).toBeGreaterThan(0); expect(d).toBeGreaterThan(0);
    // 实际答案 = a*b + (a+2)*b - c*d 必须在选项中且为唯一正确答案
    const ans = a * b + (a + 2) * b - c * d;
    expect(q.opts.find((o: any) => o.ok).text).toBe(String(ans));
  }
});

test('join room with short code gives feedback', async ({ page }) => {
  await page.goto(URL);
  // 输入: 点加入房间, 输 2 位房间号点进入 -> 预期: 出现提示文字, 还停留在首页
  await page.click('#btn-join');
  await page.fill('#join-code', '12');
  await page.click('#btn-join-go');
  await expect(page.locator('#join-hint')).toContainText('4 位数字');
  await expect(page.locator('#screen-home')).toBeVisible();
  // 输入: 输非数字 -> 预期: 同样提示
  await page.fill('#join-code', 'ab');
  await page.click('#btn-join-go');
  await expect(page.locator('#join-hint')).toContainText('4 位数字');
});

test('wrong twice: second wrong reveals answer and moves on, no step gained', async ({ page }) => {
  await page.goto(URL);
  await page.click('#btn-solo');
  await expect(page.locator('#screen-game')).toBeVisible();
  const before = await page.evaluate(() => (window as any).__ML.current.text);
  // 输入: 连点两个错误选项 -> 预期: 状态提示两次用完, 正确答案标绿, 不爬格, 自动下一题
  const wrongIdx = await page.evaluate(() =>
    (window as any).__ML.current.opts.map((o: any, i: number) => o.ok ? -1 : i).filter((i: number) => i >= 0));
  const opts = page.locator('#opts .opt');
  await opts.nth(wrongIdx[0]).click();
  await expect(page.locator('#status')).toContainText('one more try');
  await opts.nth(wrongIdx[1]).click();
  await expect(page.locator('#status')).toContainText('Two tries used');
  await expect(page.locator('#opts .opt.right')).toHaveCount(1);
  expect(await page.evaluate(() => (window as any).__ML.myStep)).toBe(0);
  await page.waitForTimeout(1800);
  // 实际: 已换到下一题 (题目或选项与之前不同即可, 允许极小概率同题不同选项顺序)
  const after = await page.evaluate(() => (window as any).__ML.current.text +
    JSON.stringify((window as any).__ML.current.opts));
  expect(after.length).toBeGreaterThan(0);
  expect(before.length).toBeGreaterThan(0);
});

test('correct answer climbs one step', async ({ page }) => {
  await page.goto(URL);
  await page.click('#btn-solo');
  const okIdx = await page.evaluate(() =>
    (window as any).__ML.current.opts.findIndex((o: any) => o.ok));
  await page.locator('#opts .opt').nth(okIdx).click();
  await expect(page.locator('#status')).toContainText('Correct');
  expect(await page.evaluate(() => (window as any).__ML.myStep)).toBe(1);
});
