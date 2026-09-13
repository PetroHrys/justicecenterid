import { expect, test } from '@playwright/test';

/**
 * Wave 41: freshness as the reader sees it.
 *
 * Three things can only be checked once the page is drawn.
 *
 *   1. THE TWO DATES ARE TWO CLAIMS. "Facts verified" is when a person read the sources;
 *      "sources last checked" is when the URLs were confirmed to still serve them. The second
 *      appears only when it adds something, and neither is ever "today".
 *
 *   2. THE CAMPAIGN WARNING IS ABOVE THE FOLD OF THE ARGUMENT. A reader deciding whether they
 *      are eligible has to see that a rule came from a dated competition BEFORE they read the
 *      rule, not in a footnote after it.
 *
 *   3. NOTHING READS AS A VACANCY. No "apply now", no countdown, no open/closed badge. This
 *      wave deliberately builds no job board, and the rendered page is where that would leak.
 */

const RECRUITMENT = [
  '/countries/ireland/police-recruitment',
  '/countries/germany/police-recruitment',
  '/countries/norway/police-recruitment',
  '/countries/czechia/police-recruitment',
  '/countries/netherlands/police-recruitment',
  '/countries/new-zealand/police-recruitment',
  '/countries/united-states/police-recruitment',
];

test.describe('Wave 41 — truthful freshness on the page', () => {
  for (const path of RECRUITMENT) {
    test(`${path} states when its facts were verified, at month precision`, async ({
      page,
    }) => {
      await page.goto(path);
      const text = await page.locator('main').innerText();
      expect(text).toMatch(
        /Facts verified: (January|February|March|April|May|June|July|August|September|October|November|December) \d{4}/,
      );
      expect(text).toMatch(/static reference page, not a live feed/i);
    });

    test(`${path} never claims to be current today`, async ({ page }) => {
      await page.goto(path);
      /*
       * ASSERTION-AWARE, after the first draft failed on all seven pages. The freshness note
       * this wave added says the page is "not a live feed" — and the guard was punishing the
       * exact sentence that makes the promise. A denial is evidence for the rule.
       */
      const DENIAL = /\b(?:no|not|never|nothing|rather than|instead of)\b/i;
      const sentences = (await page.locator('main').innerText())
        .split(/(?<=[.!?])\s+|\n+/)
        .filter((line) => !DENIAL.test(line));
      for (const sentence of sentences) {
        expect(sentence).not.toMatch(/\b(updated today|verified today|as of today)\b/i);
        expect(sentence).not.toMatch(/\b(live|real[- ]time) (data|feed|listing)\b/i);
      }
    });

    test(`${path} reads as reference, not as a vacancy`, async ({ page }) => {
      await page.goto(path);
      const text = await page.locator('main').innerText();
      expect(text).not.toMatch(
        /\b(apply now|applications are open|currently recruiting|\d+ vacancies|closing in \d+ days|open now)\b/i,
      );
      /* No countdown, no open/closed badge, no form that could be mistaken for an application. */
      await expect(page.locator('main form')).toHaveCount(0);
      await expect(page.locator('main input')).toHaveCount(0);
    });
  }

  test('a page resting on a dated campaign says so before it states the rules', async ({
    page,
  }) => {
    await page.goto('/countries/ireland/police-recruitment');
    const text = await page.locator('main').innerText();
    const warning = text.search(/rests on a dated recruitment campaign/i);
    expect(warning, 'no campaign warning on a campaign-sourced page').toBeGreaterThanOrEqual(0);
    expect(text).toMatch(/anchored to the 2024 Garda Trainee competition/i);
    expect(text).toMatch(/not standing law/i);

    /* The warning precedes the body of the page. */
    const body = text.search(/Sources/);
    expect(warning).toBeLessThan(body);
  });

  test('a page with no campaign source carries no campaign warning', async ({ page }) => {
    await page.goto('/countries/czechia/police-recruitment');
    const text = await page.locator('main').innerText();
    expect(text).not.toMatch(/rests on a dated recruitment campaign/i);
  });

  test('the freshness note survives 320px', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.goto('/countries/ireland/police-recruitment');
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(1);
  });
});

test.describe('Wave 41 — the United Kingdom is three systems', () => {
  const PATH = '/law-enforcement/what-uk-police-requirements-usually-means';

  test('the scope page says what the national criteria do not cover', async ({ page }) => {
    await page.goto(PATH);
    await expect(page.locator('h1')).toHaveCount(1);
    const text = await page.locator('main').innerText();
    expect(text).toMatch(/43 separate territorial forces/);
    expect(text).toMatch(/does not mention Scotland or Northern Ireland/);
    expect(text).toMatch(/Two of the three could not be read/i);
  });

  test('it states no requirement for the two systems it could not read', async ({ page }) => {
    await page.goto(PATH);
    const text = await page.locator('main').innerText();
    expect(text).toMatch(/NOT established/i);
    expect(text).not.toMatch(/Scotland requires (?:a|an|at least|five|two)\b/i);
    expect(text).not.toMatch(/Northern Ireland requires (?:a|an|at least|five|two)\b/i);
  });

  test('it is reachable from the England and Wales recruitment guide', async ({ page }) => {
    await page.goto('/law-enforcement/police-recruitment-in-england-and-wales');
    await expect(page.locator(`main a[href="${PATH}"]`)).toHaveCount(1);
  });

  test('it claims no schema type it cannot support', async ({ page }) => {
    await page.goto(PATH);
    const blocks = await page.locator('script[type="application/ld+json"]').allTextContents();
    const types: string[] = [];
    const walk = (node: unknown): void => {
      if (Array.isArray(node)) return node.forEach(walk);
      if (!node || typeof node !== 'object') return;
      for (const [key, value] of Object.entries(node as Record<string, unknown>)) {
        if (key === '@type') {
          if (typeof value === 'string') types.push(value);
          else if (Array.isArray(value))
            types.push(...value.filter((v): v is string => typeof v === 'string'));
        } else walk(value);
      }
    };
    blocks.forEach((b) => walk(JSON.parse(b)));
    for (const forbidden of ['JobPosting', 'Offer', 'AggregateRating', 'Review', 'Course']) {
      expect(types, `asserts ${forbidden}`).not.toContain(forbidden);
    }
  });
});
