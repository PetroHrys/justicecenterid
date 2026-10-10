import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { PUBLIC_ROUTES } from '@/content/public-routes';
import { ECOSYSTEM_PRODUCTS } from '@/content/ecosystem';
import { INTERESTING_TOOLS } from '@/content/interesting-tools';
import { SITE } from '@/lib/site';

/**
 * Wave 138 — the reader surface and the search surface, read from the BUILT output.
 *
 * A component can be right while the exported HTML is wrong, so every property the directory
 * promises is checked here against out/interesting-tools.html and the sitemap, not the React
 * source. Requires `npm run build`; the build-freshness test fails first if out/ is stale.
 */

const FILE = 'out/interesting-tools.html';
const html = () => readFileSync(FILE, 'utf8');
const mainHtml = () => {
  const h = html();
  return h.slice(h.indexOf('<main'), h.indexOf('</main>'));
};
const anchors = (fragment: string) =>
  [...fragment.matchAll(/<a\b[^>]*>[\s\S]*?<\/a>/g)].map((m) => m[0]);
const attr = (tag: string, name: string) => new RegExp(`\\s${name}="([^"]*)"`).exec(tag)?.[1];
const external = (fragment: string) =>
  anchors(fragment).filter((a) => /^https?:\/\//.test(attr(a, 'href') ?? ''));
const text = (fragment: string) =>
  fragment
    .replace(/<script[\s\S]*?<\/script>/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ');

/** The non-standard rel value, assembled so this file does not itself contain the phrase. */
const NON_STANDARD_FOLLOW = ['do', 'follow'].join('');

/** Phrases the brief forbids anywhere in copy, metadata, comments or docs. */
const FORBIDDEN_PHRASES = [
  NON_STANDARD_FOLLOW,
  ['back', 'link'].join(''),
  ['link', 'juice'].join(' '),
  ['SEO', 'network'].join(' '),
  ['partner', 'link', 'exchange'].join(' '),
  ['best', 'tools'].join(' '),
  ['top', 'tools'].join(' '),
  ['recommended', 'tools'].join(' '),
];

describe.skipIf(!existsSync(FILE))('Wave 138 — /interesting-tools as exported', () => {
  it('has exactly one h1, reading "Interesting tools"', () => {
    const h1 = [...html().matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/g)].map((m) =>
      text(m[1]!).trim(),
    );
    expect(h1).toEqual(['Interesting tools']);
  });

  it('is canonical to itself, once, and indexable', () => {
    const canonicals = [...html().matchAll(/<link rel="canonical" href="([^"]*)"/g)].map(
      (m) => m[1],
    );
    expect(canonicals).toEqual([`${SITE.origin}/interesting-tools`]);
    const robots = /<meta name="robots" content="([^"]*)"/.exec(html())?.[1] ?? '';
    expect(robots).not.toMatch(/noindex|nofollow/);
    expect(html()).toContain(
      '<title>Interesting tools in the HELPERG ecosystem | JusticeCenterID</title>',
    );
  });

  it('is in the route registry once and the sitemap once, with no alias exported', () => {
    expect(
      PUBLIC_ROUTES.filter((r) => r.path === '/interesting-tools'),
      'the route registry lists /interesting-tools more than once',
    ).toHaveLength(1);
    const sitemap = readFileSync('out/sitemap.xml', 'utf8');
    const locs = [...sitemap.matchAll(/<loc>([^<]*)<\/loc>/g)].map((m) => m[1]);
    expect(
      locs.filter((l) => l === `${SITE.origin}/interesting-tools`),
      'the sitemap lists /interesting-tools more than once',
    ).toHaveLength(1);
    expect(new Set(locs).size, 'the sitemap lists a URL twice').toBe(locs.length);
    for (const alias of ['ecosystem', 'tools']) {
      expect(existsSync(`out/${alias}.html`), `/${alias} was exported`).toBe(false);
      expect(PUBLIC_ROUTES.some((r) => r.path === `/${alias}`)).toBe(false);
    }
    const matrix = readFileSync('scripts/route-matrix.mjs', 'utf8');
    expect(matrix).toMatch(/'\/ecosystem',/);
    expect(matrix).toMatch(/'\/tools',/);
  });

  it('renders all 27 entries, and the four related services under their parents', () => {
    const main = mainHtml();
    const h3 = [...main.matchAll(/<h3\b[^>]*>([\s\S]*?)<\/h3>/g)].map((m) =>
      text(m[1]!).trim(),
    );
    const names = INTERESTING_TOOLS.map(
      (t) => ECOSYSTEM_PRODUCTS.find((p) => p.id === t.productId)!.name,
    );
    expect([...h3].sort()).toEqual([...names].sort());
    const cardOf = (name: string) => {
      const start = main.indexOf(`>${name}</h3>`);
      const next = main.indexOf('<h3', start + 1);
      return main.slice(start, next === -1 ? undefined : next);
    };
    const h4In = (fragment: string) =>
      [...fragment.matchAll(/<h4\b[^>]*>([\s\S]*?)<\/h4>/g)].map((m) => text(m[1]!).trim());
    expect(h4In(cardOf('WebmasterID'))).toEqual([
      'WebmasterID Signal',
      'WebmasterID Models',
      'WebmasterID Agent',
    ]);
    expect(h4In(cardOf('Twin Phone'))).toEqual(['Twin Phone Enterprise']);
    expect(h4In(main)).toHaveLength(4);
  });

  it('names the current site and never links to it', () => {
    const main = mainHtml();
    expect(text(main)).toContain('You are reading JusticeCenterID');
    expect(
      anchors(main).filter((a) => (attr(a, 'href') ?? '').startsWith(SITE.origin)),
    ).toEqual([]);
  });

  it('links every destination as an ordinary, unqualified, safe new-tab link with context', () => {
    const links = external(mainHtml());
    expect(links).toHaveLength(40);
    for (const a of links) {
      const href = attr(a, 'href')!;
      const rel = attr(a, 'rel') ?? '';
      expect(href.startsWith('https://'), href).toBe(true);
      expect(rel, `${href} carries a qualifying or non-standard rel value`).toBe(
        'noopener noreferrer',
      );
      expect(rel).not.toMatch(new RegExp(`nofollow|sponsored|ugc|${NON_STANDARD_FOLLOW}`));
      expect(attr(a, 'target')).toBe('_blank');
      expect(a, `${href} has no new-tab context`).toContain(
        '<span class="sr-only"> (opens in a new tab)</span>',
      );
      expect(text(a).trim(), `${href} has no meaningful text`).toMatch(
        /^(?:Visit .+|Download .+ on the App Store|Get .+ on Google Play) \(opens in a new tab\)$/,
      );
      expect(href, `${href} keeps a tracking parameter`).not.toMatch(
        /[?&](?:utm_|pcampaignid|gclid|fbclid|msclkid|ref=|aff)/,
      );
    }
  });

  it('gives every destination link the surrounding context of its card', () => {
    const main = mainHtml();
    const cards = main.split(/<li class="min-w-0 rounded-md/).slice(1);
    expect(cards).toHaveLength(27);
    for (const card of cards) {
      expect(card, 'a card has no heading').toMatch(/<h3\b/);
      expect(card, 'a card has no summary or type label').toMatch(/<p class="mt-2/);
    }
  });

  it('loads nothing from a third-party host', () => {
    const tags = [
      ...html().matchAll(
        /<(?:img|script|iframe|link|source|video|audio|embed|object)\b[^>]*>/g,
      ),
    ].map((m) => m[0]);
    for (const tag of tags) {
      const url = attr(tag, 'src') ?? attr(tag, 'href') ?? attr(tag, 'data') ?? '';
      if (!/^https?:\/\//.test(url)) continue;
      expect(new URL(url).origin, `${tag.slice(0, 80)} loads a remote asset`).toBe(SITE.origin);
    }
    expect(html()).not.toMatch(/<iframe\b/);
    expect(html()).not.toMatch(/<img\b[^>]*src="https?:\/\//);
  });

  it('shows the disclosure, and makes no claim the directory refuses', () => {
    const visible = text(mainHtml());
    expect(visible).toContain(
      'This is an owner-curated directory of products and projects presented as part of the HELPERG ecosystem.',
    );
    expect(visible).toContain(
      'It is not an independent review, a ranking or a recommendation.',
    );
    expect(visible).toContain(
      'A listing records the relationship the owner supplied and a destination that was checked.',
    );
    expect(visible).toContain(
      'Availability and product details can change, so confirm them at the destination.',
    );
    expect(visible).toContain('Links open in a new tab.');
    for (const claim of [
      /\brecommended\b/i,
      /\bwe recommend\b/i,
      /owned and operated by/i,
      /maintained by the same company/i,
      /officially endorsed/i,
      /currently supported/i,
      /market-leading/i,
      /\bactive\b/i,
    ]) {
      expect(visible, `the page claims ${claim}`).not.toMatch(claim);
    }
  });

  it('adds no outbound link to ordinary pages', () => {
    const count = (file: string) =>
      external(readFileSync(file, 'utf8')).filter(
        (a) => !(attr(a, 'href') ?? '').startsWith(SITE.origin),
      ).length;
    expect(count('out/countries/france.html')).toBe(7);
    expect(count('out/about.html')).toBe(5);
    expect(count('out/index.html')).toBe(5);
    expect(readFileSync('out/countries/france.html', 'utf8')).toContain(
      'href="/interesting-tools"',
    );
  });
});

describe('Wave 138 — the words the brief forbids appear nowhere in the feature', () => {
  it('in the page, the card, the data, the record or the exported HTML', () => {
    const files = [
      'src/app/interesting-tools/page.tsx',
      'src/components/interesting-tools/ToolCard.tsx',
      'src/content/interesting-tools.ts',
      'src/content/ecosystem.ts',
      'src/components/ecosystem/EcosystemBar.tsx',
      'docs/architecture/ecosystem-banner.md',
      'docs/research/wave-138-interesting-tools-record.md',
      'scripts/verify-ecosystem-destinations.mjs',
      'e2e/interesting-tools.spec.ts',
      ...(existsSync(FILE) ? [FILE] : []),
    ];
    for (const file of files) {
      const body = readFileSync(file, 'utf8').toLowerCase();
      for (const phrase of FORBIDDEN_PHRASES) {
        expect(body.includes(phrase.toLowerCase()), `${file} contains a forbidden phrase`).toBe(
          false,
        );
      }
    }
  });
});
