import { expect, test } from '@playwright/test';

/**
 * Wave 38: the rendered comparison.
 *
 * The decision worth testing is the one that is easiest to reverse: this comparison is NOT a
 * grid. A five-by-thirty table of coloured cells would be more readable and less honest — it
 * makes every cell look like the same kind of fact, hides the note that says what a cell
 * means, breaks at 320px and with a screen reader, and invites the eye to count greens and
 * pick a winner.
 *
 * So: no `<table>` of answers, every answer rendered with its note, and the equivalence and
 * no-ranking warnings visible before the systems begin.
 */

const PATH = '/comparisons/who-polices-what';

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

test.describe('Wave 38 — the comparison page', () => {
  test('says before anything else that it ranks nothing', async ({ page }) => {
    await page.goto(PATH);
    const text = await page.locator('main').innerText();
    const warning = text.search(/A comparison of structures, not of quality/i);
    const systems = text.search(/The systems/);
    expect(warning).toBeGreaterThanOrEqual(0);
    expect(systems).toBeGreaterThan(warning);
    expect(text).toMatch(/no such measure/i);
  });

  test('is not a grid of cells', async ({ page }) => {
    await page.goto(PATH);
    /*
     * A deliberate structural assertion. If someone later turns this into a table, this test
     * is where the reasoning is recorded and where the change has to be argued for.
     */
    await expect(page.locator('main table')).toHaveCount(0);
  });

  test('shows every answer with the note that explains it', async ({ page }) => {
    await page.goto(PATH);
    const terms = await page.locator('main dl dt').allInnerTexts();
    const defs = await page.locator('main dl dd').allInnerTexts();
    expect(terms.length).toBeGreaterThan(100);
    expect(defs.length).toBe(terms.length);
    for (const d of defs) expect(d.trim().length).toBeGreaterThan(5);
  });

  test('shows "Not established" rather than hiding the gaps', async ({ page }) => {
    await page.goto(PATH);
    const text = await page.locator('main').innerText();
    expect(text).toMatch(/Not established/);
    expect(text).toMatch(/is an answer and there are \d+ of them/i);
  });

  test('carries the "Neither" answer for the systems that need it', async ({ page }) => {
    await page.goto(PATH);
    const text = await page.locator('main').innerText();
    expect(text).toMatch(/Neither — see the note/);
    expect(text).toMatch(/integrated service/i);
  });

  test('publishes no ItemList, rating or review', async ({ page }) => {
    await page.goto(PATH);
    const types = await schemaTypes(page);
    for (const forbidden of ['ItemList', 'AggregateRating', 'Review', 'Rating', 'Dataset']) {
      expect(types, `asserts ${forbidden}`).not.toContain(forbidden);
    }
    expect(types).toContain('WebPage');
  });

  test('links out to the organisations and the country dossiers', async ({ page }) => {
    await page.goto(PATH);
    expect(
      await page.locator('main a[href^="/police-organisations/"]').count(),
    ).toBeGreaterThan(20);
    expect(await page.locator('main a[href^="/countries/"]').count()).toBeGreaterThan(20);
  });

  test('survives 320px without horizontal overflow', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.goto(PATH);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(1);
  });
});

test.describe('Wave 38 — the comparisons hub', () => {
  test('no longer says that no comparison has been published', async ({ page }) => {
    await page.goto('/comparisons');
    const text = await page.locator('main').innerText();
    expect(text).not.toMatch(/No comparisons have been published/i);
    expect(text).toMatch(/Published comparisons/i);
    await expect(page.locator('main a[href="/comparisons/who-polices-what"]')).toHaveCount(1);
  });

  test('still states the rules a comparison must satisfy', async ({ page }) => {
    await page.goto('/comparisons');
    const text = await page.locator('main').innerText();
    expect(text).toMatch(/Compare functions, not names/i);
    expect(text).toMatch(/No ranking/i);
    expect(text).toMatch(/No implicit default/i);
  });
});

test.describe('Wave 38 — the country modules reach the new families', () => {
  for (const country of ['spain', 'japan', 'nigeria', 'canada']) {
    test(`/countries/${country}/law-enforcement links to its organisations and the comparison`, async ({
      page,
    }) => {
      await page.goto(`/countries/${country}/law-enforcement`);
      expect(
        await page.locator('main a[href^="/police-organisations/"]').count(),
      ).toBeGreaterThan(0);
      await expect(page.locator('main a[href="/comparisons/who-polices-what"]')).toHaveCount(1);
    });
  }
});
