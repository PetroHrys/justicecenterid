import { describe, expect, it } from 'vitest';
import { COUNTRY_DOSSIERS } from '@/content/dossiers';
import { SOURCES, getSource } from '@/content/sources';
import { EVIDENCE_SCOPE_REASON_KINDS } from '@/monitoring/surface';
import { POLICING_STRUCTURES } from '@/content/policing-structures';
import { BORDER_STRUCTURES } from '@/content/border-structures';
import { PROSECUTION_STRUCTURES } from '@/content/prosecution-structures';
import { OVERSIGHT_STRUCTURES } from '@/content/oversight-structures';

/**
 * Wave 115 — the sources that carry the site's most consequential surfaces.
 *
 * ---------------------------------------------------------------------------
 * THE SET IS DERIVED, NOT LISTED
 * ---------------------------------------------------------------------------
 * A hand-maintained list of "important sources" is a list that stops being true the first time
 * somebody adds a comparison row. So the high-consequence set is computed from the real citation
 * graph: every source cited by any of the four comparisons, and every source cited by a published
 * border-and-customs or forensics module. Those are the surfaces where a source quietly ceasing to
 * support its claim would change what a reader is told about a country's institutions.
 *
 * The guard below is therefore a GRAPH guard. It does not ask whether a named list of sources has
 * scopes; it asks whether anything reachable from those surfaces is being monitored by a check that
 * verifies nothing.
 *
 * ---------------------------------------------------------------------------
 * WHY THE EXCEPTIONS ARE INDIVIDUAL AND NOT A CATEGORY
 * ---------------------------------------------------------------------------
 * Two kinds of source cannot carry a text anchor, and they are different from each other:
 *
 *   1. AVAILABILITY-MODE SOURCES. A source observed for availability only cannot carry an anchor:
 *      the surface audit REFUSES an evidence scope on one. When this was written, five
 *      high-consequence PDFs were here, on the stated ground that official PDFs embed generation
 *      timestamps. Wave 124 measured that ground and found it false of all nine monitored PDFs, and
 *      Waves 130–132 gave this monitor a bounded PDF extractor and then scoped all five against
 *      their extracted text. The list below is therefore empty, and a test keeps it honest.
 *
 *   2. SOURCES WHOSE PAGE NO LONGER CARRIES THE CLAIM. These are residuals: the publisher serves a
 *      shell, a cookie interstitial, or a table of contents where the record expects text. Each is
 *      named with its blocker, and none was given an anchor drawn from its own note.
 *
 * Naming them individually is the point. A category-shaped exception ("PDFs are exempt") would grow
 * quietly; a list of ids has to be edited by somebody who can be asked why.
 */

const feeds = () => {
  const map = new Map<string, Set<string>>();
  const add = (id: string, why: string) => {
    if (!map.has(id)) map.set(id, new Set());
    map.get(id)!.add(why);
  };
  const rows = (
    set: readonly { countrySlug?: string; answers: Record<string, { sources?: string[] }> }[],
    label: string,
  ) => {
    for (const r of set)
      for (const a of Object.values(r.answers))
        for (const id of a.sources ?? []) add(id, label);
  };
  rows(POLICING_STRUCTURES as never, 'who-polices-what');
  rows(BORDER_STRUCTURES as never, 'who-guards-the-border');
  rows(PROSECUTION_STRUCTURES as never, 'who-prosecutes');
  rows(OVERSIGHT_STRUCTURES as never, 'who-watches');
  for (const d of COUNTRY_DOSSIERS)
    for (const m of d.modules) {
      if (m.status !== 'published') continue;
      if (m.moduleId === 'border-and-customs' || m.moduleId === 'forensics')
        for (const id of m.sources ?? []) add(id, `${m.moduleId}:${d.slug}`);
    }
  return map;
};

/**
 * High-consequence sources that cannot carry a text anchor because they are observed for
 * AVAILABILITY, not content. Scoping one is refused by the observation-surface audit.
 */
const AVAILABILITY_ONLY: readonly string[] = [];

/** The five that were here until Wave 132 scoped them. */
const FORMERLY_AVAILABILITY_ONLY = [
  'jp-npa-police-of-japan-2020',
  'it-legge-121-1981',
  'pt-loic',
  'nz-policing-act',
  'ng-constitution',
] as const;

/**
 * High-consequence sources whose served page does not carry the claim their record makes.
 * Each is a residual with a stated blocker, not an exemption.
 */
/*
 * WAVE 127 REMOVED au-afp-act FROM THIS LIST, and the removal is the finding rather than the list
 * shrinking. Its blocker was true of the ADDRESS, not of the publisher: /latest/text serves the
 * Register's metadata panel and assembles the Act in the browser. The Register itself links, from
 * that same page, to the static text of the compilation — the route two other Australian Acts in
 * this corpus already cite. The residual was a fact about a route, and a route was available.
 */
const RESIDUAL: Record<string, string> = {
  'ar-forces':
    'the page is assembled in the browser and serves 307 characters to a direct request',
  'es-policia-nacional-home':
    'the portal redirects an automated request to a cookie interstitial',
  'ie-garda-about-us': 'the page no longer carries the designations the record cites',
  'au-victoria-police-about':
    'the served region carries navigation blurbs, not the functional groups cited',
  'es-ertzaintza-home':
    'the served region is portal navigation; the force’s own statements are not in it',
};

describe('Wave 115 — nothing consequential is watched by a check that verifies nothing', () => {
  it('every source feeding a comparison or a safety-sensitive module is scoped, or named', () => {
    const graph = feeds();
    const offenders: string[] = [];
    for (const source of SOURCES) {
      if (!(source as { monitored?: boolean }).monitored) continue;
      if (source.evidenceScope) continue;
      if (!graph.has(source.id)) continue;
      if ((AVAILABILITY_ONLY as readonly string[]).includes(source.id)) continue;
      if (source.id in RESIDUAL) continue;
      offenders.push(`${source.id} (${[...graph.get(source.id)!].join(', ')})`);
    }
    expect(
      offenders,
      `these monitored sources feed a comparison or a border/forensics module, carry no evidence ` +
        `scope, and are named neither as availability-only nor as a residual: ${offenders.join('; ')}`,
    ).toEqual([]);
  });

  it('every named exception is real, still monitored and still cited', () => {
    /*
     * The other direction. An exception list decays into a place where ids go to be forgotten
     * unless something checks that each entry still describes a live situation.
     */
    const graph = feeds();
    for (const id of [...AVAILABILITY_ONLY, ...Object.keys(RESIDUAL)]) {
      const source = getSource(id);
      expect(source, `${id} is named as an exception but is not a source`).toBeDefined();
      expect(
        (source as { monitored?: boolean }).monitored,
        `${id} is named as an exception but is no longer monitored`,
      ).toBe(true);
      expect(
        graph.has(id),
        `${id} is named as an exception but feeds no consequential surface`,
      ).toBe(true);
    }
  });

  it('no named exception has quietly acquired a scope', () => {
    /*
     * If one of these is resolved, it leaves the list. Leaving it on the list after scoping it
     * would make the list say something false about the corpus.
     */
    for (const id of [...AVAILABILITY_ONLY, ...Object.keys(RESIDUAL)]) {
      expect(
        getSource(id)!.evidenceScope,
        `${id} now has a scope and should have been removed from the exception list`,
      ).toBeUndefined();
    }
  });

  it('every residual states a blocker rather than an absence of effort', () => {
    for (const [id, reason] of Object.entries(RESIDUAL)) {
      expect(reason.length, `${id} has no stated blocker`).toBeGreaterThan(30);
      expect(
        /no time|not reached|todo|later|skipped/i.test(reason),
        `${id}'s residual reason is an absence of effort rather than a blocker: "${reason}"`,
      ).toBe(false);
    }
  });

  it('the availability-only exceptions really are observed for availability', () => {
    /*
     * The claim that makes this exception legitimate, checked rather than asserted. If one of these
     * ever becomes content-observed, it can and must be scoped.
     */
    for (const id of AVAILABILITY_ONLY) {
      const source = getSource(id)!;
      expect(
        source.evidenceScope,
        `${id} is listed as availability-only but declares a scope, which the surface audit refuses`,
      ).toBeUndefined();
    }
  });

  it('the five former availability-only exceptions are scoped on more than one passage each', () => {
    /*
     * Wave 132. Emptying the list is only progress if what replaced it asserts something: each of
     * the five must now carry anchors, and more than one, so no single phrase is the whole check.
     */
    expect(AVAILABILITY_ONLY).toEqual([]);
    for (const id of FORMERLY_AVAILABILITY_ONLY) {
      const scope = getSource(id)!.evidenceScope;
      expect(scope, `${id} lost its evidence scope`).toBeDefined();
      expect(
        scope!.anchors?.length ?? 0,
        `${id} is scoped on fewer than two passages`,
      ).toBeGreaterThan(1);
    }
  });
});

describe('Wave 115 — the scopes added are anchored on claims, not on chrome', () => {
  const ADDED = [
    'us-bjs-csllea-2018',
    'it-interno-pubblica-sicurezza',
    'nl-marechaussee-defensie',
    'hu-rendorseg-szervezete',
    'sg-spf',
    'be-police-law-1998',
    'nl-gov-police',
    'dk-politi',
    'uk-btp-what-makes-us-different',
    'ke-nps-act-cap84-iau',
    'de-bayerische-polizei-about',
    'ie-garda-organisational-structure',
    'li-landespolizei-organisation',
    'bw-police-gov',
    'jm-jcf-home',
    'lv-valsts-policija-mission',
    'fi-polamk-in-brief',
    'us-bjs-csllea-2018',
  ] as const;

  it.each(ADDED)('%s anchors on something a page could stop saying', (id) => {
    const scope = getSource(id)!.evidenceScope;
    expect(scope, `${id} has no evidence scope`).toBeDefined();
    for (const anchor of scope!.anchors ?? []) {
      expect(anchor.length, `${id} anchor is too short to carry a claim`).toBeGreaterThan(24);
      expect(anchor.length, `${id} anchor exceeds the audit bound`).toBeLessThanOrEqual(200);
      expect(
        anchor.split(/\s+/).length,
        `${id} anchor is a label rather than a claim: "${anchor}"`,
      ).toBeGreaterThan(4);
    }
  });

  it('no anchor is a survey banner, an officeholder or a postal address', () => {
    /*
     * Every one of these was proposed by the extractor and rejected on review. They are recorded
     * here as a class so a later wave does not re-propose them.
     */
    const FORBIDDEN = [
      /public perception survey/i,
      /was appointed .* on \w+ \d+, \d{4}/i,
      /PO BOX/i,
      /Chief Executive \w+ \w+ heads/i,
      /\bBACK TO TOP\b/,
      /Learn (?:about|more)/i,
    ];
    for (const source of SOURCES) {
      for (const anchor of source.evidenceScope?.anchors ?? []) {
        for (const bad of FORBIDDEN) {
          expect(bad.test(anchor), `${source.id} anchors on chrome: "${anchor}"`).toBe(false);
        }
      }
    }
  });

  it('every body-scope record argues for the region, in metadata rather than in its note', () => {
    /*
     * Carried from the observation-surface audit into the test suite, because this is where a new
     * body scope gets added and the audit is where it gets caught a run later.
     *
     * This guard used to demand the literal string `<main>` in the source NOTE. The claim was
     * right and the surface was wrong: notes render, so the guard was requiring a DOM selector in
     * text written for readers. The argument now has to be in `evidenceScopeReason`, which is
     * never rendered — and it has to name WHICH pattern was met, so prose cannot stand in for a
     * finding.
     */
    for (const source of SOURCES) {
      if (source.evidenceScope?.mode !== 'body') continue;
      const reason = source.evidenceScopeReason;
      expect(
        reason?.kind,
        `${source.id} uses the body region without recording which pattern forced it`,
      ).toBeDefined();
      expect(
        EVIDENCE_SCOPE_REASON_KINDS as readonly string[],
        `${source.id} records a scope-reason kind outside the closed set`,
      ).toContain(reason!.kind);
      expect(
        (reason!.detail ?? '').trim().length,
        `${source.id} records a scope reason too short to be an explanation`,
      ).toBeGreaterThanOrEqual(40);
    }
  });
});
