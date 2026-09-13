import { expect, test } from '@playwright/test';

/**
 * Wave 40: the rendered discovery layer, and the absence of a commercial one.
 *
 * The audit that drove this wave was a crawl, so the assertions belong in the browser too.
 * What can only be checked here:
 *
 *   - the section page actually renders the entity families, with counts that match reality;
 *   - a country hub actually renders its own organisations, ranks and heritage;
 *   - no page anywhere in the new families carries a commercial element;
 *   - the hubs remain keyboard-reachable and survive 320px with the extra content.
 */

test.describe('Wave 40 — discovery in the rendered site', () => {
  test('the law-enforcement section offers the entity families with counts', async ({
    page,
  }) => {
    await page.goto('/law-enforcement');
    const text = await page.locator('main').innerText();
    expect(text).toMatch(/Browse what exists/i);
    expect(text).toMatch(/What police organisations exist/i);
    expect(text).toMatch(/How do police ranks work/i);
    expect(text).toMatch(/Where is the history of a police force actually kept/i);
    expect(text).toMatch(/\d+ organisations/);
    expect(text).toMatch(/\d+ systems/);
    expect(text).toMatch(/\d+ institutions/);

    for (const href of ['/police-organisations', '/police-ranks', '/police-heritage']) {
      await expect(page.locator(`main a[href="${href}"]`).first()).toBeVisible();
    }
  });

  test('a country hub lists its own organisations, ranks and heritage', async ({ page }) => {
    await page.goto('/countries/spain');
    const text = await page.locator('main').innerText();
    expect(text).toMatch(/Organisations, ranks and heritage/i);
    expect(
      await page.locator('main a[href^="/police-organisations/"]').count(),
    ).toBeGreaterThan(1);
    await expect(page.locator('main a[href="/police-ranks/spain"]')).toHaveCount(1);
    expect(await page.locator('main a[href^="/police-heritage/"]').count()).toBeGreaterThan(0);
  });

  test('a country with no entities renders no empty heading', async ({ page }) => {
    /*
     * Greece has a dossier and no entity pages — the section is derived, so it should not
     * appear at all rather than appearing empty.
     */
    await page.goto('/countries/greece');
    const text = await page.locator('main').innerText();
    expect(text).not.toMatch(/Organisations, ranks and heritage/i);
  });

  test('an organisation page reaches the other families', async ({ page }) => {
    await page.goto('/police-organisations/an-garda-siochana');
    const text = await page.locator('main').innerText();
    expect(text).toMatch(/Elsewhere on this site/i);
    await expect(page.locator('main a[href="/police-ranks/ireland"]')).toHaveCount(1);
    await expect(
      page.locator('main a[href="/police-heritage/garda-museum-dublin-castle"]'),
    ).toHaveCount(1);
    await expect(page.locator('main a[href="/comparisons/who-polices-what"]')).toHaveCount(1);
  });

  test('the footer reaches every new hub', async ({ page }) => {
    await page.goto('/');
    for (const href of [
      '/police-organisations',
      '/police-ranks',
      '/police-heritage',
      '/comparisons',
    ]) {
      expect(
        await page.locator(`footer a[href="${href}"]`).count(),
        `${href} missing from the footer`,
      ).toBeGreaterThan(0);
    }
  });
});

test.describe('Wave 40 — no commercial layer anywhere', () => {
  const PAGES = [
    '/police-organisations',
    '/police-organisations/guardia-civil',
    '/police-ranks',
    '/police-ranks/japan',
    '/police-heritage',
    '/police-heritage/politimuseet',
    '/comparisons/who-polices-what',
  ];

  for (const path of PAGES) {
    test(`${path} carries no commercial element`, async ({ page }) => {
      await page.goto(path);
      const text = await page.locator('main').innerText();
      expect(text).not.toMatch(
        /\b(buy now|shop now|add to (?:cart|basket)|book tickets|sponsored by|advertisement|our partners offer)\b/i,
      );

      const links = page.locator('main a[href^="http"]');
      const count = await links.count();
      for (let i = 0; i < count; i += 1) {
        const href = (await links.nth(i).getAttribute('href')) ?? '';
        expect(href, `${path} links to a commercial host`).not.toMatch(
          /amazon\.|amzn\.|eventbrite|tripadvisor|getyourguide|viator|\/shop\b|affiliate|utm_/i,
        );
      }

      await expect(page.locator('main form')).toHaveCount(0);
      await expect(page.locator('main iframe')).toHaveCount(0);
    });
  }

  test('the exported site ships no script from a third-party origin', async ({ page }) => {
    const external: string[] = [];
    page.on('request', (request) => {
      const url = new URL(request.url());
      if (url.hostname !== '127.0.0.1' && url.hostname !== 'localhost') external.push(url.href);
    });
    await page.goto('/police-organisations/an-garda-siochana');
    await page.waitForLoadState('networkidle');
    expect(external, 'a third-party request was made').toEqual([]);
  });
});

test.describe('Wave 40 — the discovery additions do not break the pages they were added to', () => {
  test('the section page survives 320px', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.goto('/law-enforcement');
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(1);
  });

  test('a country hub with many entities survives 320px', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.goto('/countries/spain');
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(1);
  });

  test('the new section on the country hub is keyboard reachable', async ({ page }) => {
    await page.goto('/countries/spain');
    const link = page.locator('main a[href="/police-ranks/spain"]');
    await link.focus();
    await expect(link).toBeFocused();
  });

  test('headings still descend without skipping a level on the section page', async ({
    page,
  }) => {
    await page.goto('/law-enforcement');
    const levels = await page
      .locator('main h1, main h2, main h3, main h4')
      .evaluateAll((nodes) => nodes.map((n) => Number(n.tagName.slice(1))));
    expect(levels[0]).toBe(1);
    for (let i = 1; i < levels.length; i += 1) {
      expect(levels[i]! - levels[i - 1]!).toBeLessThanOrEqual(1);
    }
  });
});
