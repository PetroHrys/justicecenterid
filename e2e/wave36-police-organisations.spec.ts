import { expect, test } from '@playwright/test';

/**
 * Wave 36: the rendered page for a named police organisation.
 *
 * The registry tests prove the data is sound. These prove the PAGE is, and the two failures
 * that only appear at render time are the ones worth the browser:
 *
 *   1. STRUCTURED DATA. A page about a named organisation invites `GovernmentOrganization`,
 *      `PoliceStation` or `LocalBusiness`, and it invites `aggregateRating` with them. The
 *      first two would assert a status no source establishes; the third would be a fabricated
 *      metric on a page whose whole value is that it has none. `ItemList` is refused for the
 *      reason Waves 34 and 35 refused it: a set of named institutions marked up as an ordered
 *      list is how a ranking is expressed to a machine.
 *
 *   2. THE PAGE MUST NOT READ AS A DIRECTORY LISTING. A reader has to be able to see, without
 *      being told, that this is an independent educational page and not the organisation's own
 *      site or an advertisement for it. That means a visible affiliation disclaimer, a visible
 *      status, a visible verification date, and no call to action of any kind.
 */

const HUB = '/police-organisations';
const SAMPLE = [
  '/police-organisations/an-garda-siochana',
  '/police-organisations/guardia-civil',
  '/police-organisations/policie-ceske-republiky',
  '/police-organisations/british-transport-police',
  '/police-organisations/national-police-agency-japan',
  '/police-organisations/surete-du-quebec',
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

const IS_MISCONCEPTION = /^\s*Common belief:/i;
const DENIAL =
  /\b(?:no|not|never|nothing|none|neither|nor|must not|rather than|deliberately|without)\b/i;

/**
 * The sentences a page ASSERTS, with denials removed.
 *
 * The same helper Waves 34 and 35 use, for the same reason: a page that carefully says it
 * publishes no ranking must not fail a guard looking for the word "ranking".
 */
async function assertedSentences(page: import('@playwright/test').Page): Promise<string[]> {
  const text = await page.locator('main').innerText();
  return text
    .split(/\n+/)
    .map((line) => line.trim())
    .filter((line) => line !== '' && !IS_MISCONCEPTION.test(line))
    .flatMap((line) => line.split(/(?<=[.!?])\s+/))
    .filter((s) => !s.trim().endsWith('?'))
    .filter((s) => !DENIAL.test(s));
}

test.describe('Wave 36 — the hub', () => {
  test('lists organisations grouped by system, with one h1', async ({ page }) => {
    await page.goto(HUB);
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('h1')).toContainText('Police organisations');

    const links = page.locator('main a[href^="/police-organisations/"]');
    expect(await links.count()).toBeGreaterThanOrEqual(40);
  });

  test('says plainly that it publishes no ranking', async ({ page }) => {
    await page.goto(HUB);
    const text = await page.locator('main').innerText();
    expect(text).toMatch(/No rankings, no ratings, no reviews/i);
  });

  test('does not mark the list up as an ordered ItemList', async ({ page }) => {
    await page.goto(HUB);
    const types = await schemaTypes(page);
    expect(types).not.toContain('ItemList');
    expect(types).not.toContain('AggregateRating');
  });

  test('is reachable from the institution TYPE hub, and says how the two differ', async ({
    page,
  }) => {
    await page.goto('/institutions');
    const link = page.locator('main a[href="/police-organisations"]');
    await expect(link).toHaveCount(1);
    const text = await page.locator('main').innerText();
    expect(text).toMatch(/Named organisations/i);
  });
});

test.describe('Wave 36 — the organisation page', () => {
  for (const path of SAMPLE) {
    test(`${path} reads as an independent editorial page`, async ({ page }) => {
      await page.goto(path);
      await expect(page.locator('h1')).toHaveCount(1);

      const text = await page.locator('main').innerText();

      /* The affiliation disclaimer is the single most important thing on the page. */
      expect(text).toMatch(/not affiliated with this organisation/i);
      expect(text).toMatch(/independent educational knowledge centre/i);

      /* Status and verification date are visible, not only stored. */
      expect(text).toMatch(/Currently operating/i);
      expect(text).toMatch(/Facts last checked against sources/i);

      /* Sources are rendered on the page. */
      expect(text).toMatch(/Sources/);
    });

    test(`${path} carries no rating, ranking or call to action`, async ({ page }) => {
      await page.goto(path);
      /*
       * ASSERTION-AWARE. The first draft of this guard failed on every page, because every
       * page carries a disclaimer saying it publishes "no ranking, rating or endorsement of
       * any kind" — the guard was punishing the sentence that makes the promise. A sentence
       * that denies something is evidence for the rule, not against it.
       */
      for (const sentence of await assertedSentences(page)) {
        expect(sentence).not.toMatch(
          /\b(apply now|join us|sign up|contact us today|buy|shop)\b/i,
        );
        expect(sentence).not.toMatch(/\b(rated|rating|review score|out of 5|stars)\b/i);
        expect(sentence).not.toMatch(/\b(the best|top \d|most powerful|strongest)\b/i);
      }
    });

    test(`${path} claims no schema type it cannot support`, async ({ page }) => {
      await page.goto(path);
      const types = await schemaTypes(page);
      /*
       * Structural parse, never a substring match on the markup: `"@type": "WebPage"` and a
       * page that merely contains the word "PoliceStation" are different facts.
       */
      /*
       * `Organization` is NOT in this list. Every page on the site carries one — the
       * publisher node describing JusticeCenterID itself — and forbidding it would forbid
       * the site identifying itself. What is forbidden is a type that would assert something
       * about the SUBJECT of the page that no source establishes.
       */
      for (const forbidden of [
        'PoliceStation',
        'GovernmentOrganization',
        'LocalBusiness',
        'AggregateRating',
        'Review',
        'Product',
        'Offer',
        'JobPosting',
        'Course',
        'ItemList',
      ]) {
        expect(types, `${path} asserts ${forbidden}`).not.toContain(forbidden);
      }
      expect(types).toContain('WebPage');
      expect(types).toContain('BreadcrumbList');
    });

    test(`${path} links an official website only inside the facts list, and does not follow it`, async ({
      page,
    }) => {
      await page.goto(path);
      /*
       * Scoped to the "At a glance" list rather than to every external link on the page.
       * Source citations are external links too, and they are a different thing: a citation
       * is evidence the reader should be able to check, while the official-website link is
       * the one an institution would have an interest in acquiring. Only the latter is
       * marked nofollow, and only the latter is asserted here.
       */
      const facts = page.locator('section[aria-labelledby="facts"]');
      const external = facts.locator('a[href^="https://"]');
      const count = await external.count();
      for (let i = 0; i < count; i += 1) {
        const rel = (await external.nth(i).getAttribute('rel')) ?? '';
        expect(rel, `${path}: official-website link without nofollow`).toContain('nofollow');
      }
    });
  }
});

test.describe('Wave 36 — accessibility of the new family', () => {
  test('the hub survives 320px without horizontal overflow', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.goto(HUB);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(1);
  });

  test('an organisation page survives 320px, including long international names', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.goto('/police-organisations/polri');
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(1);
  });

  test('headings descend without skipping a level', async ({ page }) => {
    await page.goto('/police-organisations/guardia-civil');
    const levels = await page
      .locator('main h1, main h2, main h3, main h4')
      .evaluateAll((nodes) => nodes.map((n) => Number(n.tagName.slice(1))));
    expect(levels[0]).toBe(1);
    for (let i = 1; i < levels.length; i += 1) {
      expect(levels[i]! - levels[i - 1]!).toBeLessThanOrEqual(1);
    }
  });
});
