import { expect, test, type BrowserContext, type Page } from '@playwright/test';

/**
 * /interesting-tools in a real browser, against the exported output.
 *
 * Nothing here reaches a product's real host. Every request that would leave the local
 * server is fulfilled with a stub, so the suite never depends on 32 external hosts, and a
 * test that activates a link proves where it leads by the URL the new tab opens at.
 */

const PATH = '/interesting-tools';

async function stubExternal(context: BrowserContext): Promise<string[]> {
  const external: string[] = [];
  await context.route(
    (url) => url.hostname !== '127.0.0.1' && url.hostname !== 'localhost',
    async (route) => {
      external.push(route.request().url());
      await route.fulfill({
        status: 200,
        contentType: 'text/html',
        body: '<title>stub</title>',
      });
    },
  );
  return external;
}

const main = (page: Page) => page.locator('main');
const card = (page: Page, name: string) =>
  main(page).locator('li', { has: page.getByRole('heading', { level: 3, name, exact: true }) });

test.describe('the directory', () => {
  test('answers directly, with one h1, the disclosure, and every entry', async ({ page }) => {
    const response = await page.goto(PATH);
    expect(response?.status()).toBe(200);
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('h1')).toHaveText('Interesting tools');

    const disclosure = page.getByRole('region', { name: 'About this directory' });
    await expect(disclosure).toBeVisible();
    await expect(disclosure).toContainText('owner-curated directory');
    await expect(disclosure).toContainText(
      'not an independent review, a ranking or a recommendation',
    );
    await expect(disclosure).toContainText('confirm them at the destination');

    await expect(main(page).locator('h3')).toHaveCount(27);
    await expect(main(page).locator('h4')).toHaveCount(4);
  });

  test('renders related services beneath their own parents', async ({ page }) => {
    await page.goto(PATH);
    const webmaster = card(page, 'WebmasterID');
    for (const name of ['WebmasterID Signal', 'WebmasterID Models', 'WebmasterID Agent']) {
      await expect(
        webmaster.getByRole('heading', { level: 4, name, exact: true }),
      ).toBeVisible();
    }
    await expect(
      card(page, 'Twin Phone').getByRole('heading', {
        level: 4,
        name: 'Twin Phone Enterprise',
      }),
    ).toBeVisible();
    for (const name of ['WebmasterID Signal', 'Twin Phone Enterprise']) {
      await expect(
        main(page).getByRole('heading', { level: 3, name, exact: true }),
      ).toHaveCount(0);
    }
  });

  test('names the current site without linking to it', async ({ page }) => {
    await page.goto(PATH);
    await expect(main(page)).toContainText('You are reading JusticeCenterID');
    await expect(main(page).locator('a[href^="https://justicecenterid.com"]')).toHaveCount(0);
    await expect(
      main(page).getByRole('heading', { level: 3, name: 'JusticeCenterID' }),
    ).toHaveCount(0);
  });

  test('every destination is an ordinary, safe, labelled new-tab link', async ({ page }) => {
    await page.goto(PATH);
    const links = main(page).locator('a[href^="http"]');
    const count = await links.count();
    expect(count).toBe(40);
    for (let i = 0; i < count; i += 1) {
      const link = links.nth(i);
      await expect(link).toHaveAttribute('target', '_blank');
      await expect(link).toHaveAttribute('rel', 'noopener noreferrer');
      await expect(link.locator('.sr-only')).toHaveText('(opens in a new tab)');
      const href = (await link.getAttribute('href')) ?? '';
      expect(href.startsWith('https://'), href).toBe(true);
      expect(href, 'a tracking parameter survived').not.toMatch(
        /utm_|pcampaignid|gclid|fbclid/,
      );
    }
  });

  test('makes no request to any product host until a link is activated', async ({
    page,
    context,
  }) => {
    const external = await stubExternal(context);
    await page.goto(PATH);
    await page.waitForLoadState('networkidle');
    expect(external, 'the page contacted a third-party host on its own').toEqual([]);
  });
});

test.describe('reaching the directory and its destinations', () => {
  test('is reachable from the ecosystem bar on an ordinary page', async ({ page }) => {
    await page.goto('/countries/france');
    await page.getByRole('link', { name: 'Interesting tools', exact: true }).first().click();
    await expect(page).toHaveURL(/\/interesting-tools$/);
    await expect(page.locator('h1')).toHaveText('Interesting tools');
  });

  const destinations: [string, string, string][] = [
    ['SocialSportHub', 'Visit SocialSportHub', 'https://www.socialsporthub.com/'],
    ['Zip', 'Download Zip on the App Store', 'https://apps.apple.com/app/id6753772583'],
    [
      'Invoice Maker',
      'Get Invoice Maker on Google Play',
      'https://play.google.com/store/apps/details?id=com.helperg.invoicer',
    ],
    ['WebmasterID', 'Visit WebmasterID Signal', 'https://signal.webmasterid.com/'],
    ['Twin Phone', 'Visit Twin Phone', 'https://twin-phone.com/'],
    [
      'Twin Phone',
      'Download Twin Phone on the App Store',
      'https://apps.apple.com/app/id6792280945',
    ],
    [
      'Twin Phone',
      'Get Twin Phone on Google Play',
      'https://play.google.com/store/apps/details?id=com.twinphone.app',
    ],
    ['Fax', 'Visit faxB2B', 'https://faxb2b.com/'],
    ['Fax', 'Download Fax on the App Store', 'https://apps.apple.com/app/id6760895885'],
    [
      'Fax',
      'Get Fax on Google Play',
      'https://play.google.com/store/apps/details?id=com.helperg.fax.app',
    ],
  ];
  for (const [owner, label, url] of destinations) {
    test(`${label} opens ${url} in a new tab`, async ({ page, context }) => {
      await stubExternal(context);
      await page.goto(PATH);
      const link = card(page, owner).getByRole('link', {
        name: `${label} (opens in a new tab)`,
        exact: true,
      });
      await expect(link).toBeVisible();
      const [popup] = await Promise.all([context.waitForEvent('page'), link.click()]);
      await popup.waitForLoadState('domcontentloaded');
      expect(popup.url()).toBe(url);
      await popup.close();
    });
  }
});

test.describe('accessibility and layout', () => {
  test('keyboard reaches a destination with a visible focus indicator', async ({ page }) => {
    await page.goto(PATH);
    const first = main(page).locator('a[href^="http"]').first();
    for (let i = 0; i < 200; i += 1) {
      await page.keyboard.press('Tab');
      if (await first.evaluate((el) => el === document.activeElement)) break;
    }
    await expect(first).toBeFocused();
    const outline = await first.evaluate((el) => {
      const style = getComputedStyle(el);
      return { style: style.outlineStyle, width: parseFloat(style.outlineWidth) };
    });
    expect(outline.style).not.toBe('none');
    expect(outline.width).toBeGreaterThan(0);
  });

  test('headings form a logical hierarchy', async ({ page }) => {
    await page.goto(PATH);
    const levels = await main(page)
      .locator('h1, h2, h3, h4')
      .evaluateAll((els) => els.map((el) => Number(el.tagName.slice(1))));
    expect(levels[0]).toBe(1);
    for (let i = 1; i < levels.length; i += 1) {
      expect(levels[i]! - levels[i - 1]!, `heading jumps at ${i}`).toBeLessThanOrEqual(1);
    }
  });

  test('has no horizontal overflow at 320 CSS px', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.goto(PATH);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });

  test('reflows at 200% text without horizontal overflow', async ({ page }, testInfo) => {
    await page.goto(PATH);
    await page.evaluate(() => {
      document.documentElement.style.fontSize = '200%';
    });
    /*
     * The directory's own content must reflow everywhere. At desktop width the whole document
     * must as well. On the 412 px phone the shared site chrome overflows at 200% text on every
     * page — /about by more than this one — which was measured before this page existed and is
     * recorded as a limitation in docs/architecture/ecosystem-banner.md, so on that viewport the
     * assertion is on the page's own content.
     */
    const content = await main(page).evaluate((el) => el.scrollWidth - el.clientWidth);
    expect(content, 'the directory content overflows').toBeLessThanOrEqual(0);
    if (testInfo.project.name === 'desktop-chromium') {
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow).toBeLessThanOrEqual(0);
    }
    await expect(main(page).locator('a[href^="http"]').first()).toBeVisible();
  });

  test('stays legible under a dark colour-scheme preference and reduced motion', async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' });
    await page.goto(PATH);
    await expect(page.locator('h1')).toBeVisible();
    const [fg, bg] = await page
      .locator('main h3')
      .first()
      .evaluate((el) => {
        const style = getComputedStyle(el);
        const card = el.closest('li')!;
        return [style.color, getComputedStyle(card).backgroundColor];
      });
    expect(fg).not.toBe(bg);
  });
});
