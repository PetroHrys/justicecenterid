import { expect, test } from '@playwright/test';

/**
 * Wave 37: the rendered rank pages.
 *
 * Two failures only appear once the page is drawn.
 *
 *   1. AN ORDERED LIST IS A MACHINE-READABLE RANKING. Marking a rank ladder up as `ItemList`
 *      tells a search engine that the platform has ordered these things by merit, which is
 *      exactly the claim Waves 34–36 refused. `<ol>` in the DOM is fine and correct — it IS an
 *      ordered list of ranks — but it must not become structured data.
 *
 *   2. THE EQUIVALENCE WARNING MUST BE VISIBLE, NOT BURIED. The whole editorial position of
 *      this family is that ranks do not translate. If a reader has to scroll past a tidy
 *      numbered list to find that out, the page has already told them the opposite.
 */

const HUB = '/police-ranks';
const WITH_LADDER = [
  '/police-ranks/ireland',
  '/police-ranks/new-zealand',
  '/police-ranks/japan',
  '/police-ranks/spain',
  '/police-ranks/scotland',
];
const WITHOUT_LADDER = [
  '/police-ranks/norway',
  '/police-ranks/singapore',
  '/police-ranks/germany-berlin',
];

async function schemaTypes(page: import('@playwright/test').Page): Promise<string[]> {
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
  return types;
}

test.describe('Wave 37 — the hub', () => {
  test('separates systems with a ladder from systems without one', async ({ page }) => {
    await page.goto(HUB);
    await expect(page.locator('h1')).toHaveCount(1);
    const text = await page.locator('main').innerText();
    expect(text).toMatch(/Systems with a rank ladder/i);
    expect(text).toMatch(/Systems without one/i);
    expect(text).toMatch(/not (?:a )?gaps in the research|not gaps in the research/i);
  });

  test('states that no equivalence table exists or is coming', async ({ page }) => {
    await page.goto(HUB);
    const text = await page.locator('main').innerText();
    expect(text).toMatch(/No equivalence tables here/i);
  });

  test('publishes no ItemList and no rating', async ({ page }) => {
    await page.goto(HUB);
    const types = await schemaTypes(page);
    expect(types).not.toContain('ItemList');
    expect(types).not.toContain('AggregateRating');
  });
});

test.describe('Wave 37 — a system with a rank ladder', () => {
  for (const path of WITH_LADDER) {
    test(`${path} warns about equivalence before it shows the ladder`, async ({ page }) => {
      await page.goto(path);
      const text = await page.locator('main').innerText();
      const warning = text.search(/mean something only inside this system/i);
      const ladder = text.search(/The ranks/);
      expect(warning, `${path} carries no equivalence warning`).toBeGreaterThanOrEqual(0);
      expect(ladder, `${path} renders no ranks section`).toBeGreaterThanOrEqual(0);
      expect(warning, `${path} shows the ladder before the warning`).toBeLessThan(ladder);
    });

    test(`${path} renders the ladder most junior first`, async ({ page }) => {
      await page.goto(path);
      const items = await page
        .locator('section[aria-labelledby="ranks"] ol > li')
        .allInnerTexts();
      expect(items.length).toBeGreaterThan(2);
      /*
       * The section always explains what its ordering represents, but not always with the same
       * sentence. Spain's seven categorías are ordered as the statute sets out the escalas, and
       * the page says so instead of calling it a ladder — an `orderNote` added during Wave 37's
       * adversarial review, after the default wording was found to contradict the page's own
       * uncertainty note.
       */
      const description = await page.locator('section[aria-labelledby="ranks"]').innerText();
      expect(description).toMatch(/from the most junior rank upward|in the order Ley Org/i);
      if (path === '/police-ranks/spain') {
        expect(description).toMatch(/single promotion ladder, and this list is not one/i);
      }
    });

    test(`${path} does not turn its ladder into structured data`, async ({ page }) => {
      await page.goto(path);
      const types = await schemaTypes(page);
      for (const forbidden of [
        'ItemList',
        'AggregateRating',
        'Review',
        'JobPosting',
        'Offer',
      ]) {
        expect(types, `${path} asserts ${forbidden}`).not.toContain(forbidden);
      }
      expect(types).toContain('WebPage');
    });

    test(`${path} publishes no pay figure and no promotion promise`, async ({ page }) => {
      await page.goto(path);
      const text = await page.locator('main').innerText();
      expect(text).not.toMatch(/[£$€]\s?\d/);
      expect(text).not.toMatch(/\b(guaranteed promotion|you will be promoted)\b/i);
    });
  }
});

test.describe('Wave 37 — a system without a rank ladder', () => {
  for (const path of WITHOUT_LADDER) {
    test(`${path} says so, and shows no list`, async ({ page }) => {
      await page.goto(path);
      const text = await page.locator('main').innerText();
      expect(text).toMatch(/There is no single ordered ladder here/i);
      await expect(page.locator('section[aria-labelledby="ranks"]')).toHaveCount(0);
    });
  }
});

test.describe('Wave 37 — accessibility', () => {
  test('the hub survives 320px', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.goto(HUB);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(1);
  });

  test('a page of long Spanish rank titles survives 320px', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.goto('/police-ranks/spain');
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(1);
  });

  test('headings descend without skipping a level', async ({ page }) => {
    await page.goto('/police-ranks/japan');
    const levels = await page
      .locator('main h1, main h2, main h3, main h4')
      .evaluateAll((nodes) => nodes.map((n) => Number(n.tagName.slice(1))));
    expect(levels[0]).toBe(1);
    for (let i = 1; i < levels.length; i += 1) {
      expect(levels[i]! - levels[i - 1]!).toBeLessThanOrEqual(1);
    }
  });
});
