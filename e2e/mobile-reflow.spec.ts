import { expect, test, type Page } from '@playwright/test';

/**
 * Shared mobile reflow at enlarged text (Wave 139).
 *
 * Wave 138 found the shared site chrome pushing every page sideways on a 412 px phone at 200%
 * text — 35 px on /about. The causes were several, each at its own component: the header row
 * and the ecosystem bar's two groups could not wrap, the single-column grids sized themselves to
 * their longest word, and flex items in the breadcrumb, a citation list and a link list could not
 * shrink below theirs. These tests set real text enlargement (the root font size), not merely a
 * narrow viewport, and fail on the code before the fix.
 *
 * Every test sets its own viewport, so the desktop and mobile projects exercise the same
 * widths; the mobile project adds touch emulation and device scaling on top.
 */

const FAMILIES = [
  '/',
  '/about',
  '/interesting-tools',
  '/countries/germany',
  '/countries/germany/border-and-customs',
  '/comparisons/who-guards-the-border',
];
const WIDTHS = [320, 375, 390, 412];

async function enlarge(page: Page) {
  await page.evaluate(() => {
    document.documentElement.style.fontSize = '200%';
  });
}

const overflow = (page: Page) =>
  page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );

test.describe('no horizontal overflow at four phone widths, normal and 200% text', () => {
  for (const width of WIDTHS) {
    for (const path of FAMILIES) {
      test(`${path} at ${width} px`, async ({ page }) => {
        await page.setViewportSize({ width, height: 800 });
        await page.goto(path);
        expect(await overflow(page), 'overflows at normal text').toBeLessThanOrEqual(0);
        await enlarge(page);
        expect(await overflow(page), 'overflows at 200% text').toBeLessThanOrEqual(0);
      });
    }
  }
});

test.describe('the shared chrome at 320 px and 200% text', () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.goto('/about');
    await enlarge(page);
  });

  test('keeps every control inside the viewport, visible, and not overlapping another', async ({
    page,
  }) => {
    const controls = [
      page.getByRole('link', { name: 'JusticeCenterID — home' }),
      page.getByRole('link', { name: 'Interesting tools', exact: true }).first(),
      page.getByRole('button', { name: /All products/ }),
      page.getByRole('button', { name: 'Menu' }),
    ];
    const boxes = [];
    for (const control of controls) {
      await expect(control).toBeVisible();
      const box = (await control.boundingBox())!;
      expect(box.x, 'a control starts off-screen').toBeGreaterThanOrEqual(0);
      expect(box.x + box.width, 'a control ends past the viewport').toBeLessThanOrEqual(320.5);
      boxes.push(box);
    }
    for (let i = 0; i < boxes.length; i += 1) {
      for (let j = i + 1; j < boxes.length; j += 1) {
        const [a, b] = [boxes[i]!, boxes[j]!];
        const overlap =
          a.x < b.x + b.width - 0.5 &&
          b.x < a.x + a.width - 0.5 &&
          a.y < b.y + b.height - 0.5 &&
          b.y < a.y + a.height - 0.5;
        expect(overlap, `controls ${i} and ${j} overlap`).toBe(false);
      }
    }
  });

  test('shows focus on the menu control, opens and closes the menu, and returns focus', async ({
    page,
  }) => {
    const menu = page.getByRole('button', { name: 'Menu' });
    await menu.focus();
    await expect(menu).toBeFocused();
    const outline = await menu.evaluate((el) => getComputedStyle(el).outlineStyle);
    expect(outline).not.toBe('none');
    await page.keyboard.press('Enter');
    await expect(menu).toHaveAttribute('aria-expanded', 'true');
    const panel = page.getByRole('navigation', { name: 'Primary (mobile)' });
    await expect(panel).toBeVisible();
    expect(await overflow(page), 'the open menu overflows').toBeLessThanOrEqual(0);
    await page.keyboard.press('Escape');
    await expect(menu).toHaveAttribute('aria-expanded', 'false');
    await expect(menu).toBeFocused();
  });

  test('opens the ecosystem drawer without overflow, and closes it with Escape', async ({
    page,
  }) => {
    const trigger = page.getByRole('button', { name: /All products/ });
    await trigger.click();
    await expect(page.getByRole('dialog', { name: 'HELPERG ecosystem' })).toBeVisible();
    expect(await overflow(page)).toBeLessThanOrEqual(0);
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog', { name: 'HELPERG ecosystem' })).toHaveCount(0);
    await expect(trigger).toBeFocused();
  });

  test('keeps the sticky chrome above the content, without covering the page heading', async ({
    page,
  }) => {
    const chrome = (await page.locator('body > div.sticky').boundingBox())!;
    const heading = (await page.locator('main h1').boundingBox())!;
    expect(heading.y).toBeGreaterThanOrEqual(chrome.y + chrome.height - 1);
    await page.evaluate(() => window.scrollBy(0, 1200));
    const after = (await page.locator('body > div.sticky').boundingBox())!;
    expect(after.y, 'the chrome scrolled away').toBeLessThanOrEqual(1);
  });
});
