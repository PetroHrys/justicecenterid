import { describe, expect, it } from 'vitest';
import { COUNTRY_DOSSIERS, getDossier } from '@/content/dossiers';
import { PUBLIC_ROUTE_PATHS } from '@/content/public-routes';

/**
 * Wave 103 — recruitment connectivity, and why it is thematic rather than complete.
 *
 * ---------------------------------------------------------------------------
 * THE QUESTION WAVE 96 LEFT OPEN
 * ---------------------------------------------------------------------------
 * Wave 96 built a small-set connectivity rule for `border-and-customs` and deliberately did NOT
 * add `police-recruitment` to it, on the ground that "nobody has looked at whether those seven
 * pages have anything to say to each other, and connecting pages that do not is just noise".
 *
 * Somebody looked. They do — but not pairwise.
 *
 * ---------------------------------------------------------------------------
 * WHY NOT A COMPLETE GRAPH
 * ---------------------------------------------------------------------------
 * Seven pages make forty-two directed links if every one reaches every other, and most would teach
 * nothing. "Czechia also recruits police officers" is not a fact about Czechia. The border set is
 * complete because four systems each answer the same seven questions differently; the recruitment
 * set is not, because most pairs share no compared fact.
 *
 * ---------------------------------------------------------------------------
 * THE AXIS THAT DOES RUN THROUGH ALL SEVEN
 * ---------------------------------------------------------------------------
 * WHAT A CANDIDATE IS ACTUALLY APPLYING TO — and on it they give four answers:
 *
 *   a place on a degree programme      Norway · Netherlands
 *   a statutory service relationship   Czechia
 *   a job with one national employer   Ireland · New Zealand
 *   nothing national at all            Germany · United States
 *
 * So the model is SELECTIVE THEMATIC CONNECTION: four pairs along one axis, each link naming a
 * concrete difference both pages already publish. The guard below encodes that model rather than
 * counting links, so a page added later cannot sit silently outside it.
 */

/**
 * The declared model. Each pair names the axis it sits on.
 *
 * This is an inclusion list, like Wave 96's connected set — it says what IS connected and why, not
 * what is excused. It grows by decision.
 */
const THEMATIC_PAIRS: readonly { a: string; b: string; axis: string }[] = [
  { a: 'norway', b: 'netherlands', axis: 'entry as admission to an education programme' },
  {
    a: 'norway',
    b: 'czechia',
    axis: 'admission criteria against statutory conditions of service',
  },
  {
    a: 'ireland',
    b: 'new-zealand',
    axis: 'one national service, and who runs its competition',
  },
  { a: 'germany', b: 'united-states', axis: 'no national recruiter, for different reasons' },
];

const publishedSet = () =>
  COUNTRY_DOSSIERS.filter((d) =>
    d.modules.some((m) => m.moduleId === 'police-recruitment' && m.status === 'published'),
  ).map((d) => d.slug);

const proseOf = (slug: string) => {
  const found = getDossier(slug)!.modules.find((m) => m.moduleId === 'police-recruitment')!;
  return found.blocks.map((b) => ('text' in b ? (b as { text: string }).text : '')).join(' ');
};

const outboundOf = (slug: string): string[] => [
  ...new Set(
    [...proseOf(slug).matchAll(/\/countries\/([a-z-]+)\/police-recruitment/g)]
      .map((match) => match[1])
      .filter((target): target is string => target !== undefined),
  ),
];

describe('Wave 103 — the set is derived, never hardcoded', () => {
  it('derives the recruitment set from published data', () => {
    /*
     * "Seven" is a fact about today. A guard that hardcoded it would pass while a new page sat
     * unconnected, which is the exact shape of the Wave 93 defect.
     */
    const set = publishedSet();
    expect(set.length, 'the recruitment set is empty').toBeGreaterThan(1);
    for (const slug of set) {
      expect(PUBLIC_ROUTE_PATHS).toContain(`/countries/${slug}/police-recruitment`);
    }
  });

  it('every published page is in the declared model', () => {
    /*
     * The guard that encodes the MODEL rather than counting links. A page added later is either
     * placed on the axis by somebody who looked, or this fails and names it.
     */
    const paired = new Set(THEMATIC_PAIRS.flatMap((p) => [p.a, p.b]));
    const unplaced = publishedSet().filter((slug) => !paired.has(slug));
    expect(
      unplaced,
      `these recruitment pages sit outside the thematic model and nobody has decided where they belong: ${unplaced.join(', ')}`,
    ).toEqual([]);
  });

  it('every pair names both members and they exist', () => {
    for (const { a, b, axis } of THEMATIC_PAIRS) {
      expect(getDossier(a), `${a} is paired and has no dossier`).toBeDefined();
      expect(getDossier(b), `${b} is paired and has no dossier`).toBeDefined();
      expect(axis.length, `the pair ${a}/${b} names no axis`).toBeGreaterThan(20);
    }
  });
});

describe('Wave 103 — every declared pair is connected, in both directions', () => {
  it.each(THEMATIC_PAIRS)('$a and $b reach each other', ({ a, b }) => {
    expect(outboundOf(a), `${a} does not reach ${b}`).toContain(b);
    expect(outboundOf(b), `${b} does not reach ${a}`).toContain(a);
  });

  it('no page links to a country it is not paired with', () => {
    /*
     * The other half of a thematic model: it is not a complete graph, and a link outside the
     * declared axis is either a pair nobody declared or noise. Either way somebody should say so
     * here rather than let the graph fill in quietly.
     */
    const allowed = new Map<string, Set<string>>();
    for (const { a, b } of THEMATIC_PAIRS) {
      if (!allowed.has(a)) allowed.set(a, new Set());
      if (!allowed.has(b)) allowed.set(b, new Set());
      allowed.get(a)!.add(b);
      allowed.get(b)!.add(a);
    }
    for (const slug of publishedSet()) {
      const stray = outboundOf(slug).filter((target) => !allowed.get(slug)?.has(target));
      expect(
        stray,
        `${slug} links to ${stray.join(', ')}, which the thematic model does not declare`,
      ).toEqual([]);
    }
  });

  it('is not a complete graph, and that is the decision', () => {
    /*
     * Asserted rather than assumed. If a later wave connects everything to everything, this fails
     * and makes them come here — which is the same protection the border set has in reverse.
     */
    const set = publishedSet();
    const complete = set.length * (set.length - 1);
    const actual = set.reduce((total, slug) => total + outboundOf(slug).length, 0);
    expect(actual, 'the recruitment set became a complete graph').toBeLessThan(complete);
    expect(actual, 'the thematic links are gone').toBe(THEMATIC_PAIRS.length * 2);
  });
});

describe('Wave 103 — every link teaches a difference', () => {
  it('no link is a bare "see also"', () => {
    /*
     * The condition that separates a useful relationship from link spam. A link that does not say
     * what differs leaves the reader to open the page and find out whether it was worth opening.
     */
    for (const slug of publishedSet()) {
      /*
       * The link sentence AND the one after it. Germany's link reads "reaches the same answer from
       * a different direction", and the difference itself is spelled out in the next sentence —
       * which is how the prose should read. A guard confined to one sentence would have forced the
       * writing to be worse to satisfy it.
       */
      const all = proseOf(slug).split(/(?<=[.!?])\s+/);
      const sentences = all.flatMap((sentence, i) =>
        sentence.includes('/police-recruitment') ? [sentence, all[i + 1] ?? ''] : [],
      );
      expect(sentences.length, `${slug} has no sentence around its links`).toBeGreaterThan(0);
      /*
       * A CLOSED CLASS, not a list of my phrasings.
       *
       * The first two versions of this guard enumerated the words I happened to have written, and
       * both failed on prose that carried the contrast perfectly well — Germany's parallel of
       * causes, Norway's "but … where …" and "the sharpest contrast … not …". Each failure tempted
       * me to bolt on another keyword, which is the guard-matching-a-word-not-a-claim failure this
       * programme has now recorded in eight waves.
       *
       * Contrast in English is carried by a small closed class of connectives. Requiring one of
       * THOSE, in a window that also names the other system, is a check on the writing rather than
       * on my vocabulary — and a link that contains none of them is genuinely a bare pointer.
       */
      const CONTRASTIVE = [
        /\bbut\b/i,
        /\bwhere(?:as)?\b/i,
        /\bwhile\b/i,
        /\brather than\b/i,
        /\binstead\b/i,
        /\bnot\b/i,
        /\bcontrast\b/i,
        /\bdiffer/i,
        /\bopposite\b/i,
        /\bthe (?:other|same) (?:way|answer|shape)\b/i,
        /\bfrom a different direction\b/i,
        /\bbecause\b[^;]+;[^.]*\bbecause\b/i,
      ];
      const window = sentences.join(' ');
      expect(
        CONTRASTIVE.some((pattern) => pattern.test(window)),
        `${slug} links to another recruitment page without saying what differs`,
      ).toBe(true);
      for (const bare of [/\bsee also\b/i, /\bread more\b/i, /\bcompare with\b\s*\[/i]) {
        expect(bare.test(proseOf(slug)), `${slug} uses a bare pointer: ${bare}`).toBe(false);
      }
    }
  });

  it('each pair states the specific difference it exists to teach', () => {
    /*
     * The shape guard above was not enough, and two mutations proved it: they deleted the sentence
     * carrying a pair's difference, and the window still contained a contrastive connective —
     * borrowed from the OTHER link on the same page, or from the link sentence's own adjectival
     * phrase. One explanation vouching for another is this programme's recurring failure once more.
     *
     * So each pair is asserted by its content. These are the four differences the wave exists to
     * publish; if one goes, the pair has become a bare pointer with good grammar.
     */
    const prose = Object.fromEntries(publishedSet().map((slug) => [slug, proseOf(slug)]));

    expect(prose.norway, 'the Norway/Netherlands mechanism difference is gone').toMatch(
      /named POLICE programme[\s\S]{0,220}higher education generally/i,
    );
    expect(prose.netherlands, 'the Netherlands/Norway mechanism difference is gone').toMatch(
      /national coordinated admissions service[\s\S]{0,120}points score/i,
    );
    /*
     * Bound to the LINK, not to the page. The first version matched "conditions of entry are set in
     * legislation" anywhere in the module — and that sentence is Czechia's own opening claim, which
     * survives any edit to the cross-link. The page was vouching for the link again.
     */
    const czechiaLinkWindow = proseOf('czechia')
      .split(/(?<=[.!?])\s+/)
      .filter((sentence) => sentence.includes('/norway/police-recruitment'))
      .join(' ');
    expect(czechiaLinkWindow, 'the Czechia/Norway statutory contrast is gone').toMatch(
      /statute fixes|conditions a statute/i,
    );
    expect(prose.ireland, 'the Ireland/New Zealand difference is gone').toMatch(
      /run centrally BY the police service/i,
    );
    expect(prose['new-zealand'], 'the New Zealand/Ireland difference is gone').toMatch(
      /separate public appointments body/i,
    );
    expect(prose.germany, 'the Germany/US reason difference is gone').toMatch(
      /organised at Land level[\s\S]{0,200}separate employers/i,
    );
    expect(prose['united-states'], 'the US/Germany reason difference is gone').toMatch(
      /Land level[\s\S]{0,140}rather than from the number of separate employers/i,
    );
  });

  it('introduces no recruitment requirement that was not already published', () => {
    /*
     * A cross-link may restate; it may not discover. The specific risk is a sentence like "both
     * require a driving licence" written to make a link feel substantial.
     */
    for (const slug of publishedSet()) {
      const linkProse = proseOf(slug)
        .split(/(?<=[.!?])\s+/)
        .filter((s) => s.includes('/police-recruitment'))
        .join(' ');
      for (const forbidden of [
        /\bminimum age of \d+/i,
        /\brequires? a (?:driving licence|degree|diploma)\b/i,
        /\bboth (?:require|demand|set)\b/i,
        /\ball (?:seven|systems) require\b/i,
        /\b\d+ years of\b/i,
      ]) {
        expect(
          forbidden.test(linkProse),
          `${slug} invents a recruitment requirement in a cross-link: ${forbidden}`,
        ).toBe(false);
      }
    }
  });

  it('creates no new route and no recruitment comparison', () => {
    /*
     * The brief's out-of-scope list, guarded. A thematic model is cheap precisely because it adds
     * no surface: no /police-recruitment/<country>, no matrix, no fifth comparison.
     */
    expect(
      PUBLIC_ROUTE_PATHS.filter((p) => /^\/police-recruitment\/.+/.test(p)),
      'a recruitment sub-route was created',
    ).toEqual([]);
    expect(
      PUBLIC_ROUTE_PATHS.filter((p) => /^\/comparisons\/.*recruit/i.test(p)),
      'a recruitment comparison was created',
    ).toEqual([]);
  });

  it('keeps the hub as the place recruitment discovery lives', () => {
    /*
     * Canonical ownership. `/police-recruitment` owns where recruitment information is published;
     * the country modules own jurisdiction-specific requirements. Thematic links between countries
     * must not turn one country page into the hub.
     */
    expect(PUBLIC_ROUTE_PATHS).toContain('/police-recruitment');
    for (const slug of publishedSet()) {
      const prose = proseOf(slug);
      expect(
        /\bthis page lists (?:every|all)\b|\bfull list of (?:countries|systems)\b/i.test(prose),
        `${slug} is behaving like the recruitment hub`,
      ).toBe(false);
    }
  });
});
