import { expect, test } from '@playwright/test';

/**
 * Wave 39: the rendered heritage pages.
 *
 * Two things can only be checked here.
 *
 *   1. NO IMAGE. The registry has no image field, but a component could still drop one in. The
 *      rendered page is where that would show, and this family is where the temptation is
 *      greatest — thirteen institutions holding hundreds of thousands of photographs between
 *      them, none of them licensed to this platform.
 *
 *   2. NO LISTING BEHAVIOUR. A heritage page that acquires a booking link, a star rating or a
 *      `TouristAttraction` schema type has stopped being editorial, and every one of those is
 *      something a well-meaning SEO change would add.
 */

const HUB = '/police-heritage';
const SAMPLE = [
  '/police-heritage/muzeum-policie-ceske-republiky',
  '/police-heritage/garda-museum-dublin-castle',
  '/police-heritage/rcmp-heritage-centre',
  '/police-heritage/centro-de-fotografia-historica-guardia-civil',
  '/police-heritage/the-national-archives-police-records',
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

test.describe('Wave 39 — the heritage hub', () => {
  test('groups by who keeps the material, and says why', async ({ page }) => {
    await page.goto(HUB);
    await expect(page.locator('h1')).toHaveCount(1);
    const text = await page.locator('main').innerText();
    expect(text).toMatch(/Kept by a police service/i);
    expect(text).toMatch(/Kept by an independent non-profit/i);
    expect(text).toMatch(/not owned, operated, or funded by the RCMP/i);
  });

  test('states the no-hours, no-tickets, no-images rule up front', async ({ page }) => {
    await page.goto(HUB);
    const text = await page.locator('main').innerText();
    expect(text).toMatch(/No opening hours, no tickets, no images/i);
    expect(text).toMatch(/not a collection you may reproduce/i);
  });

  test('renders no image anywhere', async ({ page }) => {
    await page.goto(HUB);
    await expect(page.locator('main img')).toHaveCount(0);
    await expect(page.locator('main picture')).toHaveCount(0);
  });
});

test.describe('Wave 39 — a heritage institution page', () => {
  for (const path of SAMPLE) {
    test(`${path} reads as an independent editorial page`, async ({ page }) => {
      await page.goto(path);
      await expect(page.locator('h1')).toHaveCount(1);
      const text = await page.locator('main').innerText();
      expect(text).toMatch(/Not a visitor guide, and not affiliated/i);
      expect(text).toMatch(/What it preserves/i);
      expect(text).toMatch(/Facts last checked against sources/i);
      expect(text).toMatch(/Sources/);
    });

    test(`${path} renders no image`, async ({ page }) => {
      await page.goto(path);
      await expect(page.locator('main img')).toHaveCount(0);
      await expect(page.locator('main picture')).toHaveCount(0);
      await expect(page.locator('main figure')).toHaveCount(0);
    });

    test(`${path} carries no hours, price, booking link or rating`, async ({ page }) => {
      await page.goto(path);
      const text = await page.locator('main').innerText();
      expect(text).not.toMatch(/\b(book (?:now|tickets)|buy tickets|admission is [£$€]?\d)/i);
      expect(text).not.toMatch(/\b\d{1,2}[:.]\d{2}\s*(?:am|pm|-|–|to)\s*\d{1,2}[:.]\d{2}/i);
      expect(text).not.toMatch(/\b(must[- ]see|world[- ]class|unmissable|\d(\.\d)? stars)\b/i);
      const external = page.locator('main a[href^="https://"]');
      const count = await external.count();
      for (let i = 0; i < count; i += 1) {
        const href = (await external.nth(i).getAttribute('href')) ?? '';
        expect(href, `${path} links to a ticketing or review host`).not.toMatch(
          /tickets|booking|eventbrite|tripadvisor|getyourguide/i,
        );
      }
    });

    test(`${path} claims no schema type it cannot support`, async ({ page }) => {
      await page.goto(path);
      const types = await schemaTypes(page);
      for (const forbidden of [
        'Museum',
        'TouristAttraction',
        'LocalBusiness',
        'Place',
        'AggregateRating',
        'Review',
        'Offer',
        'Event',
        'ItemList',
      ]) {
        expect(types, `${path} asserts ${forbidden}`).not.toContain(forbidden);
      }
      expect(types).toContain('WebPage');
    });
  }

  test('a time-bound access statement is rendered with its date', async ({ page }) => {
    await page.goto('/police-heritage/garda-museum-dublin-castle');
    const text = await page.locator('main').innerText();
    expect(text).toMatch(/Public access, as officially stated/i);
    expect(text).toMatch(/Dated, and not a substitute for checking/i);
    expect(text).toMatch(/2026/);
  });

  test('the photographic archive says plainly that nothing may be reproduced', async ({
    page,
  }) => {
    await page.goto('/police-heritage/centro-de-fotografia-historica-guardia-civil');
    const text = await page.locator('main').innerText();
    expect(text).toMatch(/NO REUSE RIGHTS ARE STATED/i);
    expect(text).toMatch(/not a licence for REUSE/i);
  });
});

test.describe('Wave 39 — accessibility', () => {
  test('the hub survives 320px', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.goto(HUB);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(1);
  });

  test('a page with a long Spanish institution name survives 320px', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.goto('/police-heritage/centro-de-fotografia-historica-guardia-civil');
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(1);
  });

  test('headings descend without skipping a level', async ({ page }) => {
    await page.goto('/police-heritage/politimuseet');
    const levels = await page
      .locator('main h1, main h2, main h3, main h4')
      .evaluateAll((nodes) => nodes.map((n) => Number(n.tagName.slice(1))));
    expect(levels[0]).toBe(1);
    for (let i = 1; i < levels.length; i += 1) {
      expect(levels[i]! - levels[i - 1]!).toBeLessThanOrEqual(1);
    }
  });
});
