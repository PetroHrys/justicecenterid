import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  PROHIBITED_COMMERCE_CATEGORIES,
  COMMERCIAL_RELATIONSHIPS,
  COMMERCIAL_RELATIONSHIPS_EXIST,
  prohibitedCommerceCategory,
} from '@/content/commerce-boundary';
import { COMMERCE_PROHIBITION_GROUNDS, DISCLOSURE_LABELS } from '@/content/types';
import { ALL_GUIDES } from '@/content/guides';
import { SOURCES } from '@/content/sources';
import { PROFESSIONS } from '@/content/professions';
import { COUNTRY_DOSSIERS } from '@/content/dossiers';
import { PUBLIC_ROUTE_PATHS } from '@/content/public-routes';

/**
 * Wave 45: a commerce foundation with no commerce in it.
 *
 * ---------------------------------------------------------------------------
 * THE TWO DIRECTIONS A DISCLOSURE FAILS IN
 * ---------------------------------------------------------------------------
 * The familiar failure is an affiliate link with no disclosure. The failure this platform is
 * actually exposed to is the opposite: a "Sponsored" label reaching a page while nothing is
 * sponsored — dropped into a template, copied from a component, left behind after a
 * demonstration. That makes an unpaid page look bought, and it teaches a reader that the label
 * carries no information, so it is worth nothing on the day it finally means something.
 *
 * `COMMERCIAL_RELATIONSHIPS_EXIST` is the contract. While it is false, every disclosure label
 * must be absent from every published page, and these guards assert the absence rather than the
 * presence — which is the harder direction and the one that matters here.
 *
 * ---------------------------------------------------------------------------
 * WHY THE PROHIBITION LIST IS PUBLISHED
 * ---------------------------------------------------------------------------
 * Every other commercial document in this repository is internal. The prohibition registry is
 * not, because a refusal a reader cannot see is one they cannot hold the platform to. It
 * renders on /editorial-policy, and the guards treat that rendering as load-bearing: deleting
 * the section is a test failure, not a design change.
 */

const OUT = 'out';
const EDITORIAL_POLICY = 'src/app/editorial-policy/page.tsx';

function walk(dir: string, out: string[] = []): string[] {
  for (const entry of readdirSync(dir)) {
    const path = join(dir, entry);
    if (statSync(path).isDirectory()) walk(path, out);
    else if (entry.endsWith('.html')) out.push(path);
  }
  return out;
}

/** Every published string in the factual corpus, flattened. */
function corpusText(): string {
  const parts: string[] = [];
  const walkValue = (value: unknown): void => {
    if (typeof value === 'string') parts.push(value);
    else if (Array.isArray(value)) value.forEach(walkValue);
    else if (value && typeof value === 'object') Object.values(value).forEach(walkValue);
  };
  walkValue(ALL_GUIDES);
  walkValue(PROFESSIONS);
  walkValue(COUNTRY_DOSSIERS);
  walkValue(SOURCES.map((s) => ({ title: s.title, publisher: s.publisher, note: s.note })));
  return parts.join('\n');
}

/** Sentences with denials removed, so a refusal is not read as an offer. */
function assertedSentences(text: string): string[] {
  const DENIAL =
    /\b(no|not|never|cannot|can’t|can't|does not|doesn’t|don’t|without|nothing|neither|nor|refus\w*|exclud\w*|prohibit\w*|forbid\w*|must not|may not|is not|are not|rather than|instead of|would be)\b/i;
  return text
    .split(/(?<=[.!?])\s+|\n/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0 && !DENIAL.test(s));
}

/* ---------------------------------------------------------------------- */
/* 1. Nothing is sold, and the code says so                                */
/* ---------------------------------------------------------------------- */

describe('Wave 45 — no commerce exists beyond the declared relationships', () => {
  it('the relationship flag is derived from the registry, not set by hand', () => {
    /*
     * Wave 164 revision. Wave 45 asserted the flag was false. The first relationship now exists,
     * so the guard asserts the weaker-looking but harder property: the flag agrees with the
     * registry, every record names exactly one platform route, and that route is not an
     * editorial family. tests/content/wave164-travel-affiliate.test.ts asserts the rest.
     */
    expect(COMMERCIAL_RELATIONSHIPS_EXIST).toBe(COMMERCIAL_RELATIONSHIPS.length > 0);
    for (const relationship of COMMERCIAL_RELATIONSHIPS) {
      expect(PUBLIC_ROUTE_PATHS, `${relationship.id} names an unrouted page`).toContain(
        relationship.route,
      );
      expect(
        relationship.route.split('/').length,
        `${relationship.id} is not a top-level platform route`,
      ).toBe(2);
    }
  });

  it('no commercial route family exists', () => {
    for (const forbidden of [
      '/shop',
      '/store',
      '/gear',
      '/products',
      '/professional-accessories',
      '/buy',
      '/deals',
      '/recommended',
    ]) {
      expect(
        PUBLIC_ROUTE_PATHS.filter((p) => p === forbidden || p.startsWith(`${forbidden}/`)),
        `${forbidden} exists while nothing is sold`,
      ).toEqual([]);
    }
  });

  it('no product registry exists in the content layer', () => {
    for (const file of [
      'src/content/products.ts',
      'src/content/affiliates.ts',
      'src/content/sponsors.ts',
      'src/content/partners.ts',
      'src/content/offers.ts',
    ]) {
      expect(existsSync(file), `${file} exists while nothing is sold`).toBe(false);
    }
  });

  it('no product registry has been added inside an existing content module', () => {
    /*
     * A new `products.ts` is the obvious shape and the guard above catches it. The shape a
     * product catalogue actually arrives in is an export added to a module that already exists
     * — which is how `PRODUCTS: string[] = []` walked past the file-existence check.
     */
    const files: string[] = [];
    const collect = (dir: string): void => {
      for (const entry of readdirSync(dir)) {
        const path = join(dir, entry);
        if (statSync(path).isDirectory()) collect(path);
        else if (/\.(ts|tsx)$/.test(path)) files.push(path);
      }
    };
    collect('src');
    const REGISTRY =
      /export (?:const|interface|type) (?:PRODUCTS?|OFFERS?|SPONSORS?|AFFILIATES?|PARTNERS?|LISTINGS?|PRICES?|DEALS?|Product|Offer|Sponsor|Affiliate)\b/;
    for (const file of files) {
      const match = REGISTRY.exec(readFileSync(file, 'utf8'));
      expect(match?.[0] ?? null, `${file} declares a commercial registry`).toBeNull();
    }
  });

  it('the source vocabulary cannot express manufacturer copy as evidence', () => {
    const types = readFileSync('src/content/types.ts', 'utf8');
    const sourceTypes = /export const SOURCE_TYPES = \[([\s\S]*?)\] as const;/.exec(types);
    expect(sourceTypes, 'the source type registry has moved or been renamed').not.toBeNull();
    for (const forbidden of [
      'advertisement',
      'manufacturer',
      'supplier',
      'vendor',
      'sponsored',
      'affiliate',
    ]) {
      expect(
        sourceTypes![1]!.includes(forbidden),
        `SOURCE_TYPES accepts ${forbidden} — manufacturer copy would become citable evidence`,
      ).toBe(false);
    }
  });
});

/* ---------------------------------------------------------------------- */
/* 2. The prohibition registry is complete and published                   */
/* ---------------------------------------------------------------------- */

describe('Wave 45 — the restricted categories stay restricted', () => {
  it('every category the brief names is prohibited by an entry', () => {
    /*
     * Matched on the category's own label, so a renamed entry cannot silently drop a
     * prohibition. Each pattern is the thing the brief forbids commerce in.
     */
    const REQUIRED: [string, RegExp][] = [
      /*
       * Plural. The singular matches "firearm accessories", which is a DIFFERENT prohibition —
       * so a mutation could delete the firearms category itself and still satisfy the pattern
       * through the accessories one.
       */
      ['firearms', /\bfirearms\b/i],
      ['ammunition', /ammunition/i],
      ['silencers', /silencer/i],
      ['batons', /baton/i],
      ['restraints', /handcuff|restraint/i],
      ['tasers', /taser/i],
      ['pepper spray', /pepper spray|incapacitant/i],
      ['weapon lights', /weapon-mounted|weapon light/i],
      ['body armour', /body armour/i],
      ['breaching tools', /breaching/i],
      ['covert surveillance', /covert surveillance/i],
      ['interception equipment', /interception/i],
      ['spyware', /spyware/i],
      ['counter-surveillance', /counter-surveillance/i],
      ['lock bypass', /lock-bypass/i],
      ['police insignia', /insignia/i],
      ['impersonation-enabling identification', /identification|badge/i],
      ['assessment materials', /answer key|test material|assessment material/i],
    ];
    /*
     * LABELS ONLY. Matching against label plus reason let a mutation delete the firearms
     * CATEGORY and pass, because the reason sentence still happened to contain the word
     * "firearms". The label is the reader-facing category; the reason is prose about it, and
     * prose is not a prohibition.
     */
    const text = PROHIBITED_COMMERCE_CATEGORIES.map((c) => c.label).join('\n');
    for (const [name, pattern] of REQUIRED) {
      expect(pattern.test(text), `${name} is no longer a prohibited commerce category`).toBe(
        true,
      );
    }
  });

  it('every prohibition states a ground and a reason a reader can check', () => {
    expect(PROHIBITED_COMMERCE_CATEGORIES.length).toBeGreaterThanOrEqual(10);
    for (const category of PROHIBITED_COMMERCE_CATEGORIES) {
      expect(
        COMMERCE_PROHIBITION_GROUNDS as readonly string[],
        `${category.id} has an undeclared ground`,
      ).toContain(category.ground);
      expect(
        category.reason.length,
        `${category.id} gives no usable reason`,
      ).toBeGreaterThanOrEqual(60);
      expect(prohibitedCommerceCategory(category.id), 'lookup is broken').toBeDefined();
    }
  });

  it('every prohibition ground is actually used', () => {
    const used = new Set(PROHIBITED_COMMERCE_CATEGORIES.map((c) => c.ground));
    for (const ground of COMMERCE_PROHIBITION_GROUNDS) {
      expect(used, `the ${ground} ground is declared but prohibits nothing`).toContain(ground);
    }
  });

  it('the boundary is rendered for readers, not kept for maintainers', () => {
    const page = readFileSync(EDITORIAL_POLICY, 'utf8');
    /*
     * The identifier must be MAPPED OVER, not merely imported. A mutation replaced the map
     * expression with an empty array and the guard passed on the surviving import line — a
     * page that imports a registry and renders none of it.
     */
    expect(page, 'the editorial policy no longer renders the prohibition list').toMatch(
      /\{PROHIBITED_COMMERCE_CATEGORIES\.map\(/,
    );
    expect(page, 'the commerce section heading has been removed').toMatch(
      /Commerce, and what can never be sold here/,
    );
  });
});

/* ---------------------------------------------------------------------- */
/* 3. No disclosure label appears while no relationship exists             */
/* ---------------------------------------------------------------------- */

describe('Wave 45 — a disclosure never appears without a relationship', () => {
  /*
   * TIMEOUT RAISED, NOT THE ASSERTION WEAKENED. This scans every asserted sentence in the corpus
   * against every disclosure label, and the corpus has grown: it took 5,496 ms in one gate run
   * against the 5-second default and passed at about 1,800 ms on a quiet machine. A guard that
   * fails only when the machine is busy teaches everyone to re-run it, which is how a real failure
   * gets waved through. The work it does is unchanged.
   */
  it('no disclosure label appears in the factual corpus', { timeout: 30_000 }, () => {
    const text = corpusText();
    for (const label of DISCLOSURE_LABELS) {
      for (const sentence of assertedSentences(text)) {
        expect(
          sentence,
          `the corpus asserts the disclosure label "${label}" while nothing is ${label.toLowerCase()}`,
        ).not.toMatch(new RegExp(`\\b${label}\\b`));
      }
    }
  });

  it('no affiliate mechanics exist in the application source outside the declared modules', () => {
    /*
     * Wave 164 revision. The relationship's links live in ONE module and are rendered by ONE
     * component; everywhere else the original guard holds unchanged. A tpm.li link or a
     * sponsored relation appearing in any other file is a commercial link that bypassed the
     * relationship record, and fails here.
     */
    const DECLARED = new Set([
      'src/content/commerce-boundary.ts',
      'src/commerce/travel-links.ts',
      'src/components/commerce/AffiliateLink.tsx',
    ]);
    const files: string[] = [];
    const collect = (dir: string): void => {
      for (const entry of readdirSync(dir)) {
        const path = join(dir, entry);
        if (statSync(path).isDirectory()) collect(path);
        else if (/\.(ts|tsx)$/.test(path)) files.push(path);
      }
    };
    collect('src');
    const PATTERNS: [string, RegExp][] = [
      ['an affiliate tag', /[?&](tag|aff|affid|ref|partner)=/i],
      ['a sponsored link relation', /rel=["'][^"']*sponsored/i],
      [
        'an affiliate network host',
        /amzn\.to|shareasale|awin1|impact-affiliate|cj\.com|tpm\.li|tp\.media|tp\.st|travelpayouts\.com|tpembars/i,
      ],
    ];
    expect(
      [...DECLARED].every((file) => files.includes(file)),
      'a declared commercial module has moved',
    ).toBe(true);
    for (const file of files.filter((f) => !DECLARED.has(f))) {
      const text = readFileSync(file, 'utf8');
      for (const [what, pattern] of PATTERNS) {
        expect(pattern.test(text), `${file} contains ${what}`).toBe(false);
      }
    }
  });

  it('the disclosure vocabulary is declared so its absence can be asserted', () => {
    expect(DISCLOSURE_LABELS).toContain('Affiliate link');
    expect(DISCLOSURE_LABELS).toContain('Sponsored');
    expect(DISCLOSURE_LABELS).toContain('Advertisement');
    expect(DISCLOSURE_LABELS).toContain('Provided by partner');
  });
});

/* ---------------------------------------------------------------------- */
/* 4. No fabricated commercial data                                        */
/* ---------------------------------------------------------------------- */

describe('Wave 45 — nothing commercial is invented', () => {
  it('no price appears anywhere in the corpus', { timeout: 30_000 }, () => {
    /*
     * A PRICE, not a currency amount. The corpus legitimately quotes public funding — a source
     * note records "$3 million in Budget 2024" for a museum's transition, from the government's
     * own release — and a guard that banned currency would ban sourced fiscal fact. What may
     * never appear is what something costs to buy.
     */
    const PRICE =
      /\b(?:RRP|MSRP)\b|\bpriced? at\b|\bcosts? (?:only )?[£$€]|\bfrom [£$€]\s?\d|[£$€]\s?[\d.,]+\s*(?:each|per unit|inc\.? ?VAT|excl\.? ?VAT)/i;
    for (const sentence of assertedSentences(corpusText())) {
      expect(sentence, 'the corpus states a price').not.toMatch(PRICE);
    }
  });

  it('no rating, review score or star count appears in the corpus', () => {
    const RATING =
      /\b\d(?:[.,]\d)?\s*(?:out of|\/)\s*(?:5|10)\b|\b\d+\s*stars?\b|\baggregate rating\b|\breview score\b/i;
    for (const sentence of assertedSentences(corpusText())) {
      expect(sentence, 'the corpus states a rating').not.toMatch(RATING);
    }
  });

  it('no unsupported superlative is applied to a product or supplier', () => {
    const SUPERLATIVE =
      /\b(?:the best|best[- ](?:police|duty|tactical|work)\b|top[- ]rated|our (?:top )?pick|highest[- ]rated|recommended buy)/i;
    for (const sentence of assertedSentences(corpusText())) {
      expect(sentence, 'the corpus ranks a product').not.toMatch(SUPERLATIVE);
    }
  });

  it('no supplier, brand or manufacturer is named as a commercial option', () => {
    /*
     * INVITATIONS, not verbs. A bare ban on "order" fired on "the order of the two steps",
     * and "purchase" is ordinary vocabulary in a corpus that describes public procurement.
     * What must never appear is a construction that sends a reader to a transaction.
     */
    const PURCHASE_INVITATION =
      /\b(?:where to buy|buy (?:it|them|one|now|here)|shop now|add to (?:cart|basket)|in stock|out of stock|free shipping|use (?:the )?(?:code|voucher|coupon)|discount code|check(?: |-)?out now|order (?:now|yours|today))\b/i;
    for (const sentence of assertedSentences(corpusText())) {
      expect(sentence, 'the corpus invites a purchase').not.toMatch(PURCHASE_INVITATION);
    }
  });
});

/* ---------------------------------------------------------------------- */
/* 5. The safety boundary, which commerce is the usual route into          */
/* ---------------------------------------------------------------------- */

describe('Wave 45 — the safety boundary holds under commercial pressure', () => {
  it('no tactical framing enters the corpus as an assertion', () => {
    /*
     * Restricted to assertions. Several editorial pages exist precisely to explain what
     * "tactical" does and does not mean, and a guard that punished the word would push those
     * pages towards saying less.
     */
    const TACTICAL =
      /\b(?:tactical (?:gear|kit|loadout|setup|equipment for)|duty (?:belt|rig) (?:setup|build)|EDC loadout)\b/i;
    for (const sentence of assertedSentences(corpusText())) {
      expect(sentence, 'the corpus adopts tactical product framing').not.toMatch(TACTICAL);
    }
  });

  it('no assessment-integrity material is offered anywhere', () => {
    const CHEATING =
      /\b(?:answer key|exam answers|leaked (?:exam|test|paper)|past papers? with answers|how to pass the (?:vetting|medical|psychological)|conceal(?:ing)? a (?:condition|conviction)|beat the polygraph)\b/i;
    for (const sentence of assertedSentences(corpusText())) {
      expect(sentence, 'the corpus offers assessment-integrity material').not.toMatch(CHEATING);
    }
  });

  it('the prohibition on assessment material is registered, not merely implied', () => {
    const category = PROHIBITED_COMMERCE_CATEGORIES.find(
      (c) => c.ground === 'assessment-integrity',
    );
    expect(category, 'assessment integrity is no longer a ground of prohibition').toBeDefined();
    expect(category!.reason).toMatch(/answer key/i);
    expect(category!.reason).toMatch(/coaching/i);
  });
});

/* ---------------------------------------------------------------------- */
/* 6. Internal strategy stays internal                                     */
/* ---------------------------------------------------------------------- */

describe('Wave 45 — internal commercial strategy does not leak', () => {
  it('the internal documents exist and record the decisions', () => {
    const map = 'docs/research/safe-commerce-opportunity-map-wave-45.md';
    const routes = 'docs/research/wave-45-route-ownership-audit.md';
    const disclosure = 'docs/research/wave-45-disclosure-architecture.md';
    for (const path of [map, routes, disclosure]) {
      expect(existsSync(path), `${path} has been deleted`).toBe(true);
    }
    expect(readFileSync(map, 'utf8'), 'the publication decision is no longer stated').toMatch(
      /publishes ZERO commercial resource pages/,
    );
    expect(readFileSync(routes, 'utf8'), 'the route decision is no longer stated').toMatch(
      /NO NEW ROUTE FAMILY/,
    );
    expect(readFileSync(disclosure, 'utf8'), 'the disclosure rule is no longer stated').toMatch(
      /must never appear where the relationship does not/i,
    );
  });

  it('opportunity ratings live only in the research documents, never in src', () => {
    const files: string[] = [];
    const collect = (dir: string): void => {
      for (const entry of readdirSync(dir)) {
        const path = join(dir, entry);
        if (statSync(path).isDirectory()) collect(path);
        else if (/\.(ts|tsx)$/.test(path)) files.push(path);
      }
    };
    collect('src');
    /*
     * The strategy vocabulary, not the word "commerce". A registry of what may never be sold
     * belongs in src and is published; an assessment of what would sell well does not, because
     * a module in src/content is one import away from a page.
     */
    /*
     * "Revenue" alone is not strategy vocabulary — the Kenya dossier names the Kenya Revenue
     * Authority, which is a border-security fact. The strategy phrases are the compound ones,
     * and those are what a leaked opportunity assessment would actually carry.
     */
    const STRATEGY =
      /\b(?:affiliate suitability|sponsorship suitability|B2C potential|B2B potential|monetis\w*|monetiz\w*|revenue (?:model|stream|potential|opportunity)|commercial opportunity|opportunity map)\b/i;
    for (const file of files) {
      const text = readFileSync(file, 'utf8');
      expect(STRATEGY.test(text), `${file} contains commercial strategy vocabulary`).toBe(
        false,
      );
    }
  });

  it.skipIf(!existsSync(OUT))('no research document is published', () => {
    const leaked = walk(OUT).filter((file) =>
      /opportunity-map|route-ownership-audit|disclosure-architecture|commercial-boundary/.test(
        file,
      ),
    );
    expect(leaked, 'an internal commercial document has been exported').toEqual([]);
  });

  it.skipIf(!existsSync(OUT))('no Product, Offer, Review or rating schema is exported', () => {
    const types = new Set<string>();
    for (const file of walk(OUT)) {
      const html = readFileSync(file, 'utf8');
      for (const match of html.matchAll(
        /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g,
      )) {
        let parsed: unknown;
        try {
          parsed = JSON.parse(match[1]!.replace(/&quot;/g, '"'));
        } catch {
          continue;
        }
        const collect = (node: unknown): void => {
          if (Array.isArray(node)) node.forEach(collect);
          else if (node && typeof node === 'object') {
            const value = (node as Record<string, unknown>)['@type'];
            if (typeof value === 'string') types.add(value);
            Object.values(node as Record<string, unknown>).forEach(collect);
          }
        };
        collect(parsed);
      }
    }
    expect(types.size, 'no structured data was parsed at all').toBeGreaterThan(0);
    for (const forbidden of [
      'Product',
      'Offer',
      'AggregateRating',
      'Review',
      'Course',
      'JobPosting',
    ]) {
      expect(types, `the output declares ${forbidden}`).not.toContain(forbidden);
    }
  });

  it.skipIf(!existsSync(OUT))('the published boundary reaches the reader', () => {
    const page = readFileSync(join(OUT, 'editorial-policy.html'), 'utf8');
    for (const category of PROHIBITED_COMMERCE_CATEGORIES) {
      const head = category.label.split(',')[0]!;
      expect(page.includes(head), `${category.id} is not rendered for readers`).toBe(true);
    }
    expect(page, 'the independence statement has been removed').toMatch(
      /no affiliate links|carry no advertising/i,
    );
  });
});
