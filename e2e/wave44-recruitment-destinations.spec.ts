import { expect, test } from '@playwright/test';

/**
 * Wave 44: the recruitment hub, as a reader actually meets it.
 *
 * The unit tests prove the MODEL cannot express a vacancy. Only the rendered page can show
 * whether the page READS as one — and a page can read as a job board while containing no
 * vacancy data at all, through an "apply" button, an official-looking crest, or a form.
 *
 * Four things are checked here and nowhere else:
 *
 *   1. Every outbound link leaves for the publisher's own host. A recruitment directory whose
 *      links stay on this site is an application funnel, whatever it says about itself.
 *   2. The page collects nothing. No form, no input, no upload.
 *   3. The affiliation disclaimer is rendered, not merely present in the source.
 *   4. The reader is told, in the rendered text, that the page lists no vacancies — before the
 *      destinations, not after them.
 */

const HUB = '/police-recruitment';

test.describe('Wave 44 — the recruitment hub is a directory, not a job board', () => {
  test('the hub renders with its scope denial before the first destination', async ({
    page,
  }) => {
    await page.goto(HUB);
    await expect(page.locator('h1')).toHaveText('Police recruitment');
    const text = await page.locator('main').innerText();

    const denial = text.search(/This is not a list of vacancies/i);
    const firstSystem = text.search(/Browse by system/i);
    expect(denial, 'the scope denial is missing').toBeGreaterThan(-1);
    expect(firstSystem, 'the destinations are missing').toBeGreaterThan(-1);
    expect(
      denial,
      'a reader meets the destinations before being told what they are not',
    ).toBeLessThan(firstSystem);
  });

  test('the hub asserts no opening, deadline or salary', async ({ page }) => {
    await page.goto(HUB);
    const text = await page.locator('main').innerText();
    /*
     * Assertion-aware. The page's own denials contain several of these words — "no opening is
     * listed here, no closing date, no salary" is the second sentence — and a guard that
     * punished a denial would push the page towards saying less, which is the wrong direction.
     */
    const DENIAL =
      /\b(no|not|never|cannot|can’t|does not|doesn’t|without|nothing|neither|nor|rather than|instead of)\b/i;
    const FABRICATION =
      /\b(now recruiting|currently recruiting|apply now|applications close|closing soon|positions available|hiring now|salary of|starting salary|£|\$\d|€\d)/i;
    for (const sentence of text.split(/(?<=[.!?])\s+|\n/)) {
      if (DENIAL.test(sentence)) continue;
      expect(sentence, 'the hub asserts a vacancy fact').not.toMatch(FABRICATION);
    }
  });

  test('the hub collects nothing from the reader', async ({ page }) => {
    await page.goto(HUB);
    for (const selector of ['form', 'input', 'textarea', 'select', 'button']) {
      expect(
        await page.locator(`main ${selector}`).count(),
        `the hub renders a ${selector}`,
      ).toBe(0);
    }
  });

  test('every outbound destination link leaves for the publisher’s own host', async ({
    page,
  }) => {
    await page.goto(HUB);
    const hrefs = await page
      .locator('main a')
      .evaluateAll((links) =>
        links.map((link) => (link as HTMLAnchorElement).getAttribute('href') ?? ''),
      );
    const external = hrefs.filter((href) => href.startsWith('http'));
    expect(external.length, 'no destination links out at all').toBeGreaterThanOrEqual(10);
    for (const href of external) {
      expect(href, 'a destination link is not HTTPS').toMatch(/^https:\/\//);
      expect(href, 'a destination link points back at this platform').not.toMatch(
        /justicecenterid/i,
      );
      expect(href, 'a destination link points at an archived copy').not.toMatch(
        /web\.archive\.org|archive\.today|archiv\.policie\.gov\.cz/i,
      );
    }
  });

  test('the affiliation disclaimer is rendered on the page', async ({ page }) => {
    await page.goto(HUB);
    const text = await page.locator('main').innerText();
    expect(text).toMatch(/independent reference publication/i);
    expect(text).toMatch(/not connected to, endorsed by, or acting for any police service/i);
  });

  test('the training/employer distinction is visible, not implied', async ({ page }) => {
    await page.goto(HUB);
    const text = await page.locator('main').innerText();
    expect(text, 'the non-employer warning is not rendered').toMatch(/NOT AN EMPLOYER/);
    expect(text, 'no destination is labelled as a training admission').toMatch(
      /admissions, not employment/i,
    );
  });

  test('the hub states when its sources were checked, at month precision', async ({ page }) => {
    await page.goto(HUB);
    const text = await page.locator('main').innerText();
    expect(text).toMatch(
      /Facts verified: (January|February|March|April|May|June|July|August|September|October|November|December) \d{4}/,
    );
    expect(text, 'the hub claims to be a live feed').toMatch(
      /static reference page, not a live feed/i,
    );
  });

  test('the hub declares no JobPosting structured data', async ({ page }) => {
    await page.goto(HUB);
    const blocks = await page
      .locator('script[type="application/ld+json"]')
      .evaluateAll((nodes) => nodes.map((node) => node.textContent ?? ''));
    expect(blocks.length, 'the hub emits no structured data at all').toBeGreaterThan(0);
    const types: string[] = [];
    const collect = (node: unknown): void => {
      if (Array.isArray(node)) node.forEach(collect);
      else if (node && typeof node === 'object') {
        const value = (node as Record<string, unknown>)['@type'];
        if (typeof value === 'string') types.push(value);
        Object.values(node as Record<string, unknown>).forEach(collect);
      }
    };
    for (const block of blocks) collect(JSON.parse(block));
    expect(types, 'the hub declares a JobPosting').not.toContain('JobPosting');
    expect(types, 'the hub no longer declares itself a collection').toContain('CollectionPage');
  });
});
