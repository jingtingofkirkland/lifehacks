import { test, expect } from '@playwright/test';

test('tools index lists the key tools', async ({ page }) => {
  await page.goto('/tools/');

  await expect(
    page.getByRole('heading', { name: /tip calculator/i }),
  ).toBeVisible();
  await expect(
    page.getByRole('heading', { name: /merge racer/i }),
  ).toBeVisible();
  await expect(
    page.getByRole('heading', { name: /bubble pop/i }),
  ).toBeVisible();
  await expect(
    page.getByRole('heading', { name: /bridge builder/i }),
  ).toBeVisible();
});

test('tools index features the education section', async ({ page }) => {
  await page.goto('/tools/');

  await expect(
    page.getByRole('heading', { name: /learning games for kids/i }),
  ).toBeVisible();
  await expect(
    page.getByRole('link', { name: /view all learning games/i }),
  ).toHaveAttribute('href', '/tools/education/');
});

test('education page lists the three learning games', async ({ page }) => {
  await page.goto('/tools/education/');

  await expect(
    page.getByRole('heading', { name: /is your child ready for math kangaroo/i }),
  ).toBeVisible();

  // The hero CTA is the one-tap start into the readiness check
  // (the game card below links to the same page, so take the first).
  await expect(
    page
      .getByRole('link', { name: 'Take the free check', exact: true })
      .first(),
  ).toHaveAttribute('href', '/tools/kangaroo/readiness/');

  const games: Array<[RegExp, string]> = [
    [/merge racer/i, '/tools/math-addition/'],
    [/bubble pop/i, '/tools/math-bubble-pop/'],
    [/bridge builder/i, '/tools/math-bridge-builder/'],
  ];
  for (const [name, href] of games) {
    const card = page.getByRole('link', { name });
    await expect(card).toBeVisible();
    await expect(card).toHaveAttribute('href', href);
  }
});

test('education hero CTA navigates to the readiness check', async ({
  page,
}) => {
  await page.goto('/tools/education/');

  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));

  // The hero CTA is the first of two links with this name (the game card
  // below links to the same page, so take the first).
  await page
    .getByRole('link', { name: 'Take the free check', exact: true })
    .first()
    .click();

  await expect(page).toHaveURL(/\/tools\/kangaroo\/readiness\//);
  expect(errors).toEqual([]);
});

test('education page promotes the weekly newsletter', async ({ page }) => {
  await page.goto('/tools/education/');

  await expect(
    page.getByRole('heading', { name: /weekly math worksheet/i }),
  ).toBeVisible();

  const cta = page.getByRole('link', { name: /subscribe free/i });
  await expect(cta).toBeVisible();
  await expect(cta).toHaveAttribute('href', '/newsletter/');
});

test('education page links to the Instagram account', async ({ page }) => {
  await page.goto('/tools/education/');

  const ig = page.getByRole('link', { name: /follow on instagram/i });
  await expect(ig).toBeVisible();
  await expect(ig).toHaveAttribute('href', 'https://www.instagram.com/zeehome2025/');
  await expect(ig).toHaveAttribute('target', '_blank');
});

test('tip calculator computes tip and total for a bill', async ({ page }) => {
  await page.goto('/tools/tip-calculator/');

  // Default tip preset is 18%.
  await page.getByLabel(/bill amount/i).fill('100');

  await expect(page.getByText('$18.00', { exact: true }).first()).toBeVisible();
  await expect(
    page.getByText('$118.00', { exact: true }).first(),
  ).toBeVisible();

  // Splitting across 2 people shows the per-person amount: 118 / 2 = 59.
  await page.getByRole('button', { name: '+' }).click();
  await expect(page.getByText('Per Person')).toBeVisible();
  await expect(page.getByText('$59.00', { exact: true }).first()).toBeVisible();
});

test('merge racer: tapping a correct number-car pair advances the race', async ({
  page,
}) => {
  await page.goto('/tools/math-addition/');

  const target = page.locator('#targetNumber');
  await expect(target).toContainText(/\d+/);
  const targetNum = Number(await target.textContent());

  const values = (await page.locator('.number-car').allTextContents()).map((t) =>
    Number(t),
  );
  expect(values).toHaveLength(6);

  let pair: [number, number] | null = null;
  for (let i = 0; i < values.length && !pair; i += 1) {
    for (let j = i + 1; j < values.length; j += 1) {
      if (values[i] + values[j] === targetNum) pair = [i, j];
    }
  }
  expect(pair).not.toBeNull();

  await page.locator('.number-car').nth(pair![0]).click();
  await page.locator('.number-car').nth(pair![1]).click();

  // Correct merge registers in the stats (regression: scoring must work).
  await expect(page.locator('#feedbackText')).toContainText('Turbo merge!');
  await expect(page.locator('#streakStat')).toHaveText('1');
});

test('merge racer: a wrong pair bounces and the worksheet still prints', async ({
  page,
}) => {
  await page.goto('/tools/math-addition/');

  const targetNum = Number(await page.locator('#targetNumber').textContent());
  const values = (await page.locator('.number-car').allTextContents()).map((t) =>
    Number(t),
  );
  let pair: [number, number] | null = null;
  for (let i = 0; i < values.length && !pair; i += 1) {
    for (let j = i + 1; j < values.length; j += 1) {
      if (values[i] + values[j] !== targetNum) pair = [i, j];
    }
  }
  expect(pair).not.toBeNull();
  await page.locator('.number-car').nth(pair![0]).click();
  await page.locator('.number-car').nth(pair![1]).click();
  await expect(page.locator('#feedbackText')).toContainText('Close');

  // Worksheet: a sheet generates and the Name line stays flexible on mobile
  // (regression for the mobile overflow fix).
  await page.locator('#generate-btn').click();
  await expect(
    page.locator('#worksheet-grid .sheet-problem').first(),
  ).toBeVisible();
  await expect(page.locator('.name-line')).toBeVisible();
  await expect(page.locator('.name-line .name-blank')).toBeVisible();
});

/** Solve the center equation for the missing number. */
async function bubblePopAnswer(page: import('@playwright/test').Page) {
  const raw = (await page.locator('#equation').textContent()) ?? '';
  const text = raw.replace(/\s+/g, '');
  const m = text.match(/^(\d+|\?)([+-])(\d+|\?)=(\d+|\?)$/);
  if (!m) throw new Error(`cannot parse equation: ${text}`);
  const num = (s: string): number | null => (s === '?' ? null : Number(s));
  const t1 = num(m[1]);
  const op = m[2];
  const t3 = num(m[3]);
  const t5 = num(m[4]);
  if (t1 === null) return op === '+' ? t5! - t3! : t5! + t3!;
  return op === '+' ? t5! - t1 : t1 - t5!;
}

test('bubble pop: popping the correct bubble scores a point', async ({
  page,
}) => {
  await page.goto('/tools/math-bubble-pop/');

  const answer = await bubblePopAnswer(page);
  const values = (
    await page.locator('.bubble').allTextContents()
  ).map((t) => Number(t));
  expect(values).toHaveLength(5);
  expect(values).toContain(answer);

  // Bubbles drift continuously, so force the click: Playwright's
  // stability check can never pass on a moving target.
  await page
    .locator('.bubble', { hasText: new RegExp(`^${answer}$`) })
    .click({ force: true });

  // Correct pop registers in the stats (regression: scoring must work).
  await expect(page.locator('#feedbackText')).toContainText('Pop!');
  await expect(page.locator('#scoreStat')).toHaveText('1');
  await expect(page.locator('#streakStat')).toHaveText('1');
});

test('bubble pop: a wrong tap wobbles and the worksheet still prints', async ({
  page,
}) => {
  await page.goto('/tools/math-bubble-pop/');

  const answer = await bubblePopAnswer(page);
  const values = (
    await page.locator('.bubble').allTextContents()
  ).map((t) => Number(t));
  const wrong = values.find((v) => v !== answer);
  expect(wrong).toBeDefined();

  await page
    .locator('.bubble', { hasText: new RegExp(`^${wrong}$`) })
    .click({ force: true });
  await expect(page.locator('#feedbackText')).toContainText('try again');
  await expect(page.locator('#streakStat')).toHaveText('0');

  // Worksheet: a sheet generates and the Name line stays flexible on mobile
  // (regression for the mobile overflow fix).
  await page.locator('#generate-btn').click();
  await expect(
    page.locator('#worksheet-grid .sheet-problem').first(),
  ).toBeVisible();
  await expect(page.locator('.name-line')).toBeVisible();
  await expect(page.locator('.name-line .name-blank').first()).toBeVisible();
});

test.describe('mobile worksheet layout', () => {
  // Phone viewport matching the reported style issue (controls clipped at the
  // right edge of the "Take it to paper" card).
  test.use({ viewport: { width: 390, height: 844 } });

  test('worksheet control cards do not overflow horizontally on phones', async ({
    page,
  }) => {
    for (const route of [
      '/tools/math-addition/',
      '/tools/math-bubble-pop/',
      '/tools/math-bridge-builder/',
    ]) {
      await page.goto(route);
      const card = page.locator('.math-tool .generator').first();
      await expect(card).toBeVisible();
      const overflow = await card.evaluate(
        (el) => el.scrollWidth - el.clientWidth,
      );
      // A 1px tolerance for sub-pixel rounding; anything more is the bug.
      expect(overflow, `${route} worksheet card overflows`).toBeLessThanOrEqual(
        1,
      );
    }
  });
});

test('bridge builder: a correct answer lays a plank', async ({ page }) => {
  await page.goto('/tools/math-bridge-builder/');

  const answer = Number(
    await page.locator('#problemText').getAttribute('data-answer'),
  );
  expect(Number.isInteger(answer)).toBe(true);

  await page.locator('#answerInput').fill(String(answer));
  await page.locator('#submitBtn').click();

  // Correct answer registers in the stats (regression: scoring must work).
  await expect(page.locator('#feedbackText')).toContainText(/plank|bridge|animal/i);
  await expect(page.locator('#scoreStat')).toHaveText('1');
  await expect(page.locator('#bridgeStat')).toHaveText('1/6');
  await expect(page.locator('#plankRow .plank-slot.filled')).toHaveCount(1);
});

test('bridge builder: a wrong answer wobbles and the worksheet still prints', async ({
  page,
}) => {
  await page.goto('/tools/math-bridge-builder/');

  const answer = Number(
    await page.locator('#problemText').getAttribute('data-answer'),
  );
  await page.locator('#answerInput').fill(String(answer + 1));
  await page.locator('#submitBtn').click();

  await expect(page.locator('#feedbackText')).toContainText(/wobble/i);
  await expect(page.locator('#streakStat')).toHaveText('0');
  // The drawing tip appears on the wooden pier sign.
  await expect(page.locator('#pierBoard.visible')).toBeVisible();
  await expect(page.locator('#tipDrawing svg').first()).toBeVisible();

  // Worksheet: a sheet generates and the Name line stays flexible on mobile
  // (regression for the mobile overflow fix).
  await page.locator('#generate-btn').click();
  await expect(
    page.locator('#worksheet-grid .sheet-problem').first(),
  ).toBeVisible();
  await expect(page.locator('.name-line')).toBeVisible();
  await expect(page.locator('.name-line .name-blank').first()).toBeVisible();
});
