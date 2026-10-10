import { describe, expect, it } from 'vitest';
import {
  CURRENT_PRODUCT_ID,
  ECOSYSTEM_PRODUCTS,
  RAIL_PRODUCTS,
  getProduct,
  type EcosystemProduct,
} from '@/content/ecosystem';
import {
  INTERESTING_TOOLS,
  TOOL_CATEGORY_LABELS,
  resolvedTools,
  toolLinks,
  toolsByCategory,
  type ToolSummary,
} from '@/content/interesting-tools';

/**
 * Waves 135–136 — the registry reconciled, and the directory that presents it.
 *
 * The decision these tests hold is docs/architecture/ecosystem-banner.md §6: one registry
 * for identity, names and URLs; a presentation module that refers to it by id; every
 * identity accounted for exactly once; ordinary, clean, verified destinations; sourced
 * summaries or a factual label, and nothing else.
 */

const TOP = INTERESTING_TOOLS.map((t) => t.productId);
const RELATED = INTERESTING_TOOLS.flatMap((t) => (t.related ?? []).map((r) => r.productId));

const allSummaries = (): { id: string; summary: ToolSummary }[] =>
  INTERESTING_TOOLS.flatMap((t) => [
    ...(t.summary ? [{ id: t.productId, summary: t.summary }] : []),
    ...(t.related ?? []).flatMap((r) =>
      r.summary ? [{ id: r.productId, summary: r.summary }] : [],
    ),
  ]);

const urlsOf = (p: EcosystemProduct) =>
  [p.canonicalUrl, p.iosUrl, p.androidUrl].filter((u): u is string => Boolean(u));

/** Query parameters that track, attribute or share rather than identify a destination. */
const TRACKING =
  /[?&](?:utm_[a-z]+|pcampaignid|gclid|fbclid|msclkid|mc_[a-z]+|ref|referrer|aff(?:iliate)?(?:_id)?|campaign|src|source|ct|pt|mt)=/i;

describe('Wave 136 — the registry after reconciliation', () => {
  it('holds 32 identities: 27 top-level, 4 related, 1 current', () => {
    expect(ECOSYSTEM_PRODUCTS).toHaveLength(32);
    expect(TOP).toHaveLength(27);
    expect(RELATED).toHaveLength(4);
    expect(
      ECOSYSTEM_PRODUCTS.filter((p) => p.status === 'current-site').map((p) => p.id),
    ).toEqual([CURRENT_PRODUCT_ID]);
  });

  it('adds the three new products with their clean canonical URLs and confirmed titles', () => {
    const expected: [string, string, string][] = [
      [
        'socialsporthub',
        'https://www.socialsporthub.com',
        'SocialSportHub — find your sport, build a healthier life',
      ],
      [
        'university4students',
        'https://university4students.com',
        'University4Students — University Life. Student Life. Your Future.',
      ],
      ['logisticid', 'https://logisticid.com', 'LogisticID — European Road Freight Forwarding'],
    ];
    for (const [id, url, title] of expected) {
      const p = getProduct(id);
      expect(p, `${id} is missing`).toBeDefined();
      expect(p!.canonicalUrl).toBe(url);
      expect(p!.confirmedTitle).toBe(title);
      expect(p!.status).toBe('listed');
      expect(p!.verificationStatus).toBe('content-confirmed');
    }
  });

  it('enriches Fax and Twin Phone instead of duplicating them', () => {
    const fax = getProduct('app-fax')!;
    expect(fax.canonicalUrl).toBe('https://faxb2b.com');
    expect(fax.iosUrl).toBe('https://apps.apple.com/app/id6760895885');
    expect(fax.androidUrl).toBe(
      'https://play.google.com/store/apps/details?id=com.helperg.fax.app',
    );
    expect(fax.confirmedTitle).toMatch(
      /^Online Fax for Business and Teams \| faxB2B \(website\)/,
    );
    const twin = getProduct('twin-phone')!;
    expect(twin.canonicalUrl).toBe('https://twin-phone.com');
    expect(twin.iosUrl).toBe('https://apps.apple.com/app/id6792280945');
    expect(twin.androidUrl).toBe(
      'https://play.google.com/store/apps/details?id=com.twinphone.app',
    );
    expect(twin.confirmedTitle).toMatch(/TwinPhone: Second Phone Number/);
    const urls = ECOSYSTEM_PRODUCTS.flatMap(urlsOf);
    for (const url of [fax.canonicalUrl!, twin.iosUrl!, twin.androidUrl!]) {
      expect(
        urls.filter((u) => u === url),
        `${url} is recorded twice`,
      ).toHaveLength(1);
    }
  });

  it('keeps every URL unique, HTTPS, on an approved store host where it is a store, and untracked', () => {
    const urls = ECOSYSTEM_PRODUCTS.flatMap(urlsOf);
    expect(new Set(urls).size, 'a destination URL is recorded twice').toBe(urls.length);
    for (const p of ECOSYSTEM_PRODUCTS) {
      for (const url of urlsOf(p)) {
        expect(new URL(url).protocol, `${p.id}: ${url}`).toBe('https:');
        expect(url, `${p.id} carries a tracking parameter`).not.toMatch(TRACKING);
      }
      if (p.iosUrl) expect(new URL(p.iosUrl).host, `${p.id}`).toBe('apps.apple.com');
      if (p.androidUrl) expect(new URL(p.androidUrl).host, `${p.id}`).toBe('play.google.com');
      if (p.androidUrl)
        expect([...new URL(p.androidUrl).searchParams.keys()], `${p.id}`).toEqual(['id']);
      if (p.iosUrl) expect(new URL(p.iosUrl).search, `${p.id}`).toBe('');
    }
  });

  it('keeps ids, names and timeline orders unique', () => {
    for (const key of ['id', 'name', 'timelineOrder'] as const) {
      const values = ECOSYSTEM_PRODUCTS.map((p) => p[key]);
      expect(new Set(values).size, `a ${key} is used twice`).toBe(values.length);
    }
  });

  it('gives every listed destination its verification evidence', () => {
    for (const p of ECOSYSTEM_PRODUCTS.filter((x) => x.status === 'listed')) {
      expect(p.verificationStatus, p.id).toBe('content-confirmed');
      expect(p.verifiedOn, p.id).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect((p.confirmedTitle ?? '').length, `${p.id} has no confirmed title`).toBeGreaterThan(
        0,
      );
    }
  });

  it('adds no outbound link to ordinary pages: the rail is unchanged', () => {
    /*
     * The rail is the only part of the ecosystem layer written into every page's HTML. The
     * three new records are not featured, so no ordinary page gains an outbound link.
     */
    expect(RAIL_PRODUCTS.map((p) => p.id)).toEqual([
      'helperg',
      'justicecenterid',
      'webmasterid',
      'twin-phone',
      'esimky',
      'hr-helperg',
    ]);
  });
});

describe('Wave 136 — the directory accounts for every identity exactly once', () => {
  it('resolves every directory id to exactly one registry record', () => {
    for (const id of [...TOP, ...RELATED]) {
      expect(
        ECOSYSTEM_PRODUCTS.filter((p) => p.id === id),
        `${id} does not resolve once`,
      ).toHaveLength(1);
    }
  });

  it('places every registry identity once: as the current site, top-level, or related', () => {
    const placed = [CURRENT_PRODUCT_ID, ...TOP, ...RELATED];
    expect(new Set(placed).size, 'a product is placed twice').toBe(placed.length);
    const unaccounted = ECOSYSTEM_PRODUCTS.map((p) => p.id).filter(
      (id) => !placed.includes(id),
    );
    expect(unaccounted, 'registry identities missing from the directory').toEqual([]);
  });

  it('never makes a product both top-level and related, and never lists the current site', () => {
    expect(TOP.filter((id) => RELATED.includes(id))).toEqual([]);
    expect([...TOP, ...RELATED]).not.toContain(CURRENT_PRODUCT_ID);
  });

  it('puts each related service under its own parent', () => {
    const parentOf = Object.fromEntries(
      INTERESTING_TOOLS.flatMap((t) =>
        (t.related ?? []).map((r) => [r.productId, t.productId]),
      ),
    );
    expect(parentOf).toEqual({
      'webmasterid-signal': 'webmasterid',
      'webmasterid-models': 'webmasterid',
      'webmasterid-agent': 'webmasterid',
      'twin-phone-enterprise': 'twin-phone',
    });
  });

  it('orders the 27 top-level entries uniquely, in the order the owner set', () => {
    const orders = INTERESTING_TOOLS.map((t) => t.order);
    expect(new Set(orders).size, 'a display order is used twice').toBe(orders.length);
    expect(resolvedTools().map((t) => t.product.name)).toEqual([
      'HELPERG',
      'Petro Hrys',
      'WebmasterID',
      'Cash Workspace',
      'Twin Phone',
      'Talent Partner ID',
      'HR HELPERG',
      'GeoBusinessIQ',
      'Global City Intelligence',
      'SocialSportHub',
      'AgricultureID',
      'FaunaHub',
      'BuildDesignHub',
      'Printer Archive',
      'Virtue & Power',
      'Asteria Star',
      'PDF Edit & Convert',
      'eSIMky',
      'University4Students',
      'LogisticID',
      'Zip',
      'Smart Printer',
      'Fax',
      'PDF Editor',
      'CV Builder',
      'Invoice Maker',
      'Pocket Manager',
    ]);
  });

  it('groups by the registry’s categories with reader-friendly labels, and drops nothing', () => {
    const groups = toolsByCategory();
    expect(groups.map((g) => g.label)).toEqual(Object.values(TOOL_CATEGORY_LABELS));
    expect(groups.flatMap((g) => g.tools)).toHaveLength(27);
  });
});

describe('Wave 136 — links the directory can render', () => {
  it('renders website, App Store and Google Play links exactly as the registry holds them', () => {
    for (const tool of resolvedTools()) {
      const hrefs = tool.links.map((l) => l.href);
      expect(hrefs, tool.product.id).toEqual(urlsOf(tool.product));
    }
    const twin = resolvedTools().find((t) => t.product.id === 'twin-phone')!;
    expect(twin.links.map((l) => l.kind)).toEqual(['website', 'app-store', 'google-play']);
    const fax = resolvedTools().find((t) => t.product.id === 'app-fax')!;
    expect(fax.links.map((l) => l.label)).toEqual([
      'Visit faxB2B',
      'Download Fax on the App Store',
      'Get Fax on Google Play',
    ]);
  });

  it('gives every link descriptive text naming the product and the destination', () => {
    const labels = resolvedTools().flatMap((t) => [
      ...t.links,
      ...t.related.flatMap((r) => r.links),
    ]);
    for (const link of labels) {
      expect(link.label).toMatch(
        /^(?:Visit .+|Download .+ on the App Store|Get .+ on Google Play)$/,
      );
      expect(link.label).not.toMatch(/click here|read more|learn more|^here$/i);
    }
    expect(new Set(labels.map((l) => l.label)).size, 'two links share one label').toBe(
      labels.length,
    );
  });

  it('renders no link for an unverified record, and none for the current site', () => {
    const unverified = { ...getProduct('logisticid')!, status: 'unverified' as const };
    expect(toolLinks(unverified)).toEqual([]);
    expect(toolLinks(getProduct(CURRENT_PRODUCT_ID)!)).toEqual([]);
    const withUrl = { ...getProduct(CURRENT_PRODUCT_ID)!, canonicalUrl: 'https://example.org' };
    expect(toolLinks(withUrl), 'the current site produced a self-link').toEqual([]);
  });
});

describe('Wave 136 — summaries meet the evidence standard', () => {
  it('every entry has a sourced summary or falls back to a factual label', () => {
    for (const { id, summary } of allSummaries()) {
      expect(summary.sources.length, `${id} names no source`).toBeGreaterThan(0);
      expect(summary.verifiedOn, id).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(summary.verifiedOn <= '2026-10-10', `${id} claims a future check`).toBe(true);
    }
  });

  it('each source resolves to a destination the product actually has, or to its own site', () => {
    for (const { id, summary } of allSummaries()) {
      const p = getProduct(id)!;
      for (const source of summary.sources) {
        if (source.kind === 'website')
          expect(p.canonicalUrl, `${id} cites a website it lacks`).toBeDefined();
        if (source.kind === 'app-store')
          expect(p.iosUrl, `${id} cites an App Store listing it lacks`).toBeDefined();
        if (source.kind === 'google-play')
          expect(p.androidUrl, `${id} cites a Play listing it lacks`).toBeDefined();
        if (source.kind === 'page') {
          expect(new URL(source.url).host, `${id} cites a page off its own site`).toBe(
            new URL(p.canonicalUrl!).host,
          );
          expect(
            ECOSYSTEM_PRODUCTS.flatMap(urlsOf),
            `${id} repeats a registry URL`,
          ).not.toContain(source.url);
          expect(source.url).not.toMatch(TRACKING);
        }
      }
    }
  });

  it('is one neutral sentence with no claim the standard forbids', () => {
    const forbidden =
      /\b(?:best|top|leading|market-leading|recommended|we recommend|endorsed|officially|active|currently supported|owned and operated|award|#1|number one|millions|thousands of users|launched in|since \d{4}|free)\b/i;
    for (const { id, summary } of allSummaries()) {
      expect(summary.text, `${id}`).not.toMatch(forbidden);
      expect(summary.text.trim().endsWith('.'), `${id} is not a sentence`).toBe(true);
      expect(
        summary.text.split(/(?<=[a-z)])\.\s+[A-Z]/).length,
        `${id} is more than one sentence`,
      ).toBe(1);
    }
  });

  it('never repeats a registry name or URL in the presentation data', () => {
    const names = ECOSYSTEM_PRODUCTS.map((p) => p.name);
    const urls = ECOSYSTEM_PRODUCTS.flatMap(urlsOf);
    const values = [
      ...allSummaries().map((s) => s.summary.text),
      ...INTERESTING_TOOLS.flatMap((t) => (t.websiteName ? [t.websiteName] : [])),
    ];
    for (const value of values) {
      for (const name of names) {
        const word = new RegExp(
          `(^|[^\\p{L}\\p{N}])${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}($|[^\\p{L}\\p{N}])`,
          'u',
        );
        expect(word.test(value), `"${value}" repeats the registry name "${name}"`).toBe(false);
      }
      for (const url of urls) expect(value).not.toContain(url);
    }
  });

  it('says on the Fax card that the website and the app are separate services', () => {
    const fax = INTERESTING_TOOLS.find((t) => t.productId === 'app-fax')!;
    expect(fax.summary!.text).toMatch(/separate/);
    expect(fax.summary!.sources).toContainEqual({
      kind: 'page',
      url: 'https://faxb2b.com/legal/terms',
    });
  });
});
