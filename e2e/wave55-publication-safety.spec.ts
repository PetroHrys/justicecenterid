import { expect, test } from '@playwright/test';

/**
 * Publication safety as a reader meets it — scenarios 31, 32, 33.
 *
 * The structural tests prove the notice is in the exported HTML. Only a browser can prove the
 * rest: that it survives JavaScript being disabled, that it is readable at 320 px and at 200 %
 * zoom, and that it does not depend on colour.
 */

const SAMPLE = '/countries/ireland/police-recruitment';

test.describe('Wave 55 — the safe state reaches a reader', () => {
  test('31 · the page renders identically with JavaScript disabled', async ({ browser }) => {
    /*
     * The test that matters most. If safety depended on hydration, a reader with JS off — and
     * every crawler — would see the unqualified claim.
     */
    const withJs = await browser.newContext({ javaScriptEnabled: true });
    const withoutJs = await browser.newContext({ javaScriptEnabled: false });
    const a = await withJs.newPage();
    const b = await withoutJs.newPage();
    await a.goto(SAMPLE);
    await b.goto(SAMPLE);
    const textA = await a.locator('main').innerText();
    const textB = await b.locator('main').innerText();
    expect(textB.length).toBeGreaterThan(500);
    expect(textB, 'the page differs without JavaScript').toBe(textA);
    await withJs.close();
    await withoutJs.close();
  });

  test('32, 33 · no horizontal overflow at 320px or at 200% zoom', async ({ page }) => {
    for (const viewport of [
      { width: 320, height: 720 },
      { width: 640, height: 512 },
    ]) {
      await page.setViewportSize(viewport);
      await page.goto(SAMPLE);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow, `overflow at ${viewport.width}px`).toBeLessThanOrEqual(1);
    }
  });

  test('a publication notice would be readable, not colour-only', async ({ page }) => {
    /*
     * Asserted on the callout the notice uses, which carries a visible heading and a text
     * variant label. A state conveyed only by a border colour is invisible to a screen reader
     * and to anyone who cannot distinguish it.
     */
    /*
     * Checked on /police-recruitment, which carries callouts. /methodology does not, and the
     * first version of this test asserted against a page with none — a guard that would have
     * failed for the absence of the thing rather than for a defect in it.
     *
     * The property: every callout states its variant as TEXT and carries a text title, so the
     * state is never conveyed by the border colour alone.
     */
    await page.goto('/police-recruitment');
    const callouts = page.locator('main aside');
    const count = await callouts.count();
    expect(count, 'no callout to check the pattern against').toBeGreaterThan(0);
    for (let i = 0; i < count; i += 1) {
      const text = (await callouts.nth(i).innerText()).trim();
      expect(text.length, 'a callout carries no text at all').toBeGreaterThan(20);
      /* The variant label is rendered as words, not as a colour. */
      expect(text, 'a callout has no textual variant label').toMatch(/^[A-Z][A-Za-z ]{1,20}\n/);
    }
  });

  test('no monitoring or publication diagnostic reaches a reader', async ({ page }) => {
    for (const path of [SAMPLE, '/police-recruitment', '/methodology']) {
      await page.goto(path);
      const text = await page.locator('main').innerText();
      for (const internal of [
        'awaiting-review',
        'manifest-unusable',
        'evidence-changed',
        'fingerprintPrefix',
        'data/publication',
        'revocations.json',
      ]) {
        expect(text, `${path} leaks "${internal}"`).not.toContain(internal);
      }
    }
  });

  test('the page never claims to be verified, live or currently open', async ({ page }) => {
    await page.goto(SAMPLE);
    const text = await page.locator('main').innerText();
    const DENIAL = /\b(no|not|never|cannot|does not|without|nothing|rather than)\b/i;
    const CLAIM =
      /\b(verified live|currently open|now recruiting|guaranteed current|always accurate)\b/i;
    for (const sentence of text.split(/(?<=[.!?])\s+/)) {
      if (DENIAL.test(sentence)) continue;
      expect(sentence, 'an overclaim reached the page').not.toMatch(CLAIM);
    }
  });
});
