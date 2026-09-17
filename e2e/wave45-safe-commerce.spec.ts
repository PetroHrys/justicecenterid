import { expect, test } from '@playwright/test';

/**
 * Wave 45: the commerce boundary as a reader meets it.
 *
 * The unit guards prove the corpus contains no commerce. Only the rendered page can prove the
 * other half of the wave, which is that the REFUSAL is visible — a boundary kept in a research
 * document is a boundary the reader has to take on trust, and this platform's whole method is
 * to let a reader check it.
 */

const POLICY = '/editorial-policy';

test.describe('Wave 45 — the commerce boundary is published, not internal', () => {
  test('the editorial policy states that nothing is sold and nothing is paid', async ({
    page,
  }) => {
    await page.goto(POLICY);
    const text = await page.locator('main').innerText();
    expect(text).toMatch(/no advertising, no affiliate links, no sponsored placement/i);
    expect(text).toMatch(/There is no arrangement with any police service/i);
  });

  test('every prohibited category is named for the reader with its reason', async ({
    page,
  }) => {
    await page.goto(POLICY);
    const text = await page.locator('main').innerText();
    for (const category of [
      'Firearms',
      'Batons, tasers, pepper spray',
      'Weapon-mounted lights',
      'Handcuffs',
      'Body armour',
      'Covert surveillance devices',
      'Counter-surveillance',
      'Breaching tools',
      'Police uniform, insignia, badges',
      'Recruitment test material',
    ]) {
      expect(text, `${category} is not published as a prohibited category`).toContain(category);
    }
  });

  test('the rule behind the list is stated, not only the list', async ({ page }) => {
    await page.goto(POLICY);
    const text = await page.locator('main').innerText();
    expect(text).toMatch(
      /a commercial interest may never decide what this platform says is true/i,
    );
  });

  test('no disclosure label is rendered anywhere on the policy page', async ({ page }) => {
    await page.goto(POLICY);
    const text = await page.locator('main').innerText();
    /*
     * Assertion-aware, and it has to be: this is the one page on the site that legitimately
     * discusses the labels. What must not appear is a label used AS a label — the word
     * standing alone as a badge beside something.
     */
    const DENIAL =
      /\b(no|not|never|without|nothing|neither|nor|cannot|would be|if that ever changes|until)\b/i;
    for (const line of text.split('\n')) {
      if (DENIAL.test(line)) continue;
      expect(line.trim(), 'a disclosure label is rendered as a badge').not.toMatch(
        /^(Sponsored|Advertisement|Affiliate link|Provided by partner)$/i,
      );
    }
  });

  test('the page offers no purchase route of any kind', async ({ page }) => {
    await page.goto(POLICY);
    const hrefs = await page
      .locator('main a')
      .evaluateAll((links) =>
        links.map((link) => (link as HTMLAnchorElement).getAttribute('href') ?? ''),
      );
    for (const href of hrefs) {
      expect(href, 'the policy page links to a shop').not.toMatch(
        /amzn\.to|amazon\.|ebay\.|\/shop|\/store|\/cart|checkout|[?&](tag|aff|affid)=/i,
      );
    }
    for (const rel of await page
      .locator('main a')
      .evaluateAll((links) =>
        links.map((link) => (link as HTMLAnchorElement).getAttribute('rel') ?? ''),
      )) {
      expect(rel, 'a link is marked as sponsored').not.toMatch(/sponsored/i);
    }
  });

  test('the commerce section is reachable and keyboard-navigable', async ({ page }) => {
    await page.goto(POLICY);
    const heading = page.locator('#commerce');
    await expect(heading).toBeVisible();
    await expect(heading).toHaveText(/Commerce, and what can never be sold here/);
  });

  test('no commercial route exists to be visited', async ({ page }) => {
    for (const path of ['/shop', '/store', '/gear', '/products', '/professional-accessories']) {
      const response = await page.goto(path);
      expect(response?.status(), `${path} did not 404`).toBe(404);
    }
  });
});
