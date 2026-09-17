import { expect, test } from '@playwright/test';

/**
 * The monitoring disclosure, as a reader meets it.
 *
 * The unit guards prove the methodology page SOURCE says the right things. Only the rendered
 * page can prove the other half: that the disclosure is readable, reachable, works without
 * JavaScript, and adds no status indicator anywhere on the site.
 */

const METHODOLOGY = '/methodology';

test.describe('Wave 49 — the monitoring disclosure', () => {
  test('is rendered, and says the process verifies nothing', async ({ page }) => {
    await page.goto(METHODOLOGY);
    const text = await page.locator('main').innerText();
    expect(text).toMatch(/re-checks the URLs behind our citations on a weekly schedule/);
    expect(text).toMatch(/does not verify anything, and nothing it observes is published/);
    expect(text).toMatch(/proves nothing about whether the document still says/);
  });

  test('keeps the verified date attached to a person, not to a check', async ({ page }) => {
    await page.goto(METHODOLOGY);
    const text = await page.locator('main').innerText();
    expect(text).toMatch(/always refers to a person having read it/);
    expect(text).toMatch(/never to an automated check/);
  });

  test('refuses the comprehensiveness claim in the reader’s own words', async ({ page }) => {
    await page.goto(METHODOLOGY);
    const text = await page.locator('main').innerText();
    expect(text).toMatch(/not comprehensive/);
    expect(text).toMatch(/is not thereby more current than one that is not/);
  });

  test('appears in the heading order without breaking it', async ({ page }) => {
    await page.goto(METHODOLOGY);
    await expect(page.locator('h1')).toHaveCount(1);
    const levels = await page
      .locator('main :is(h1,h2,h3,h4)')
      .evaluateAll((nodes) => nodes.map((n) => Number(n.tagName.slice(1))));
    for (let i = 1; i < levels.length; i += 1) {
      expect(levels[i]! - levels[i - 1]!, 'a heading level was skipped').toBeLessThanOrEqual(1);
    }
    await expect(page.locator('#monitoring')).toBeVisible();
  });

  test('reads without JavaScript, because it is prerendered text', async ({ browser }) => {
    /*
     * The disclosure is the one place a reader goes to find out whether to trust a date. It
     * must not depend on hydration.
     */
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto(METHODOLOGY);
    const text = await page.locator('main').innerText();
    expect(text).toMatch(/does not verify anything/);
    await context.close();
  });

  test('does not overflow at 320px or at 200% zoom', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 720 });
    await page.goto(METHODOLOGY);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow, 'horizontal overflow at 320px').toBeLessThanOrEqual(1);

    await page.setViewportSize({ width: 640, height: 512 });
    const zoomed = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(zoomed, 'horizontal overflow at 200% zoom').toBeLessThanOrEqual(1);
  });

  test('is keyboard reachable', async ({ page }) => {
    await page.goto(METHODOLOGY);
    await page.keyboard.press('Tab');
    const focused = await page.evaluate(() => document.activeElement?.tagName ?? '');
    expect(focused).not.toBe('BODY');
  });

  test('adds no status indicator anywhere a reader can see', async ({ page }) => {
    /*
     * The thing this wave deliberately did not build. A per-source freshness badge would mean
     * stale automation could make stale data look current: the job keeps confirming a URL
     * answers while the document behind it changed, and the reader sees a fresh marker over a
     * claim nobody re-read.
     */
    for (const path of [
      '/methodology',
      '/sources',
      '/police-recruitment',
      '/countries/ireland',
    ]) {
      await page.goto(path);
      const text = await page.locator('main').innerText();
      expect(text, `${path} renders a status badge`).not.toMatch(
        /\b(?:status:|monitor(?:ed|ing) status|last checked automatically|link status|uptime)\b/i,
      );
      expect(text, `${path} renders an observation instant`).not.toMatch(
        /\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/,
      );
    }
  });

  test('no monitoring route is reachable', async ({ page }) => {
    for (const path of ['/status', '/monitoring', '/freshness', '/health']) {
      const response = await page.goto(path);
      expect(response?.status(), `${path} did not 404`).toBe(404);
    }
  });
});
