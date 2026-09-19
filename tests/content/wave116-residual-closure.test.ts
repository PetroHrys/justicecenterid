import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { SOURCES, getSource } from '@/content/sources';

/**
 * Wave 116 — the corpus-wide closure, and the residuals that survive it honestly.
 *
 * ---------------------------------------------------------------------------
 * 141 → 43, AND WHY 43 IS NOT A FAILURE
 * ---------------------------------------------------------------------------
 * Every one of the 141 monitored sources that carried no evidence scope has been re-read against
 * the address its record cites. 98 now carry a scope whose anchors were verified against the served
 * document through the repository's own resolver. 43 do not, and they divide into two kinds that
 * are not the same kind at all:
 *
 *   AVAILABILITY-ONLY (14). Observed for availability rather than content, because their content
 *   type is not normalizable — official PDFs, whose bytes change with an embedded generation
 *   timestamp while the document does not. The observation-surface audit REFUSES an evidence scope
 *   on such a source. These are not unfinished work; scoping them is a thing the platform forbids,
 *   and pretending otherwise would put a text anchor on a document the monitor reads as binary.
 *
 *   CONTENT-RESIDUAL (29). Observed for content, and the served document does not carry the claim
 *   the record makes. Every one has a blocker stated below, drawn from what the re-read actually
 *   found rather than from a category.
 *
 * ---------------------------------------------------------------------------
 * WHAT WAS REFUSED
 * ---------------------------------------------------------------------------
 * A zero here was reachable and would have been a lie. 19 machine-proposed anchors were rejected on
 * review in Wave 115 and would have closed most of this list: a rotating survey banner carrying a
 * date, two current officeholders, postal-address boilerplate, an image caption, a page's own table
 * of contents, mutable collection counts, a future museum project. Each resolves today and each
 * would go on resolving after the page stopped saying anything this platform published from it.
 *
 * The rule the whole migration turns on: an anchor is a statement about what the monitor must still
 * find. A residual that says "the served page does not carry this claim" is more useful to the next
 * wave than an anchor that says nothing.
 */

const monitored = () => SOURCES.filter((s) => (s as { monitored?: boolean }).monitored);

/**
 * Sources the monitor reads as binary or otherwise observes for availability. A text anchor on one
 * of these is refused by the observation-surface audit, so they cannot be closed by scoping.
 */
const AVAILABILITY_ONLY = [
  'jp-npa-police-of-japan-2020',
  'it-legge-121-1981',
  'pt-loic',
  'nz-policing-act',
  'ng-constitution',
  'ie-garda-trainee-booklet-2024',
  'us-bjs-training-academies-2022',
  'ie-garda-eligibility-regulations',
  'no-politiet-ressursanalyse-2024',
  'no-kripos',
  'no-okokrim',
  'no-utrykningspolitiet',
  'no-nasjonalt-id-senter',
  'ua-supreme-court-about',
] as const;

/** Content-observed sources whose served document does not carry the claim, with the blocker. */
const CONTENT_RESIDUAL: Record<string, string> = {
  'au-afp-act':
    'the address serves the Act’s metadata panel and table of contents; the enacted text is assembled in the browser',
  'ar-forces':
    'the page is assembled in the browser and serves 307 characters of navigation to a direct request',
  'nz-police-eligibility':
    'the served region is entirely navigation; the eligibility content is assembled in the browser',
  'ie-garda-about-us':
    'the served region is a cookie notice and navigation; the designations the record cites are not in it',
  'es-policia-nacional-home':
    'the portal redirects an automated request to a cookie interstitial whose only text is boilerplate and the page’s own meta description',
  'us-chp-about':
    'the served region carries a road-safety campaign statement, not the institutional description the record cites',
  'au-victoria-police-about':
    'the served region carries navigation teasers; the functional groups the record cites are not stated',
  'es-ertzaintza-home':
    'the served region is portal chrome in Basque; the force’s own statements are assembled in the browser',
  'nz-police-about-us':
    'the served region carries navigation teasers rather than the structural statements the record cites',
  'au-victoria-police-museum':
    'the served region points at a separate museum site rather than describing the museum',
  'ca-rcmp-heritage-centre-national-museum':
    'the served region carries a funding statement, not the institutional description the record cites',
  'es-museo-guardia-civil':
    'the only candidate statement describes a future project rather than the present institution',
  'es-centro-fotografia-historica-guardia-civil':
    'the served region contains unresolved localisation placeholders in place of its text',
  'se-polismuseet-samlingar': 'the only candidate statements are mutable collection counts',
  'fi-poliisimuseo-in-brief': 'the only candidate statements are mutable collection counts',
  'uk-scotland-police-recruitment-portal':
    'the criteria are served as an unpunctuated fragment list with no sentence to anchor',
  'uk-ni-policing-board-psni-recruitment':
    'the served region is a referral blurb pointing at a separate recruitment site',
  'us-ny-state-police':
    'the only candidate statement names the current Superintendent and a staffing figure',
  'us-secret-service-about':
    'the only candidate statement is a statute heading rather than a claim',
  'us-postal-inspection-about':
    'the served region yields only a sentence fragment beginning "and"',
  'us-park-police-about': 'the only candidate statement is an image caption',
  'uk-cnc-about': 'the served region is the page’s own table of contents',
  'ca-opp-who-we-are': 'the host did not answer a direct request during this programme',
  'lu-police-about':
    'the served region carries the force’s motto, not the national-service statement the record cites',
  'be-comite-p-home': 'the host answers HTTP 403 to an automated request',
  'ro-politia-de-frontiera-atributii':
    'the served region is navigation; the duties the record cites are assembled in the browser',
  'lv-policijas-koledza-par-mums':
    'the served region is navigation and budget indexes; the institutional description is not in it',
  'fi-polamk-site':
    'the served region is a slogan and navigation; the only other candidate was postal-address boilerplate',
  'dk-politiskolen':
    'the served region carries recruitment encouragement, not an institutional statement',
};

describe('Wave 116 — every starting offender ended in exactly one state', () => {
  it('the ledger accounts for all 141, and each row has a status', () => {
    const ledger = readFileSync('docs/research/wave-114-evidence-scope-ledger.md', 'utf8');
    const rows = [
      ...ledger.matchAll(/^\|\s*\d+\s*\|\s*`([a-z0-9-]+)`.*\|\s*([A-Z-]+)\s*\|\s*$/gm),
    ];
    expect(rows.length, 'the ledger no longer accounts for every starting offender').toBe(141);
    const allowed = new Set([
      'RESOLVED',
      'CORRECTED',
      'RECLASSIFIED',
      'WITHDRAWN',
      'RESIDUAL',
      'PENDING',
    ]);
    const bad = rows.filter((m) => !allowed.has(m[2]!)).map((m) => `${m[1]}=${m[2]}`);
    expect(bad, `ledger rows carry a status outside the vocabulary: ${bad.join(', ')}`).toEqual(
      [],
    );
  });

  it('no starting offender is left PENDING', () => {
    /*
     * PENDING was the state every row began in. A row still in it at the end of the programme is a
     * source nobody assessed, which is the one outcome the migration was not allowed to produce.
     */
    const ledger = readFileSync('docs/research/wave-114-evidence-scope-ledger.md', 'utf8');
    const pending = [
      ...ledger.matchAll(/^\|\s*\d+\s*\|\s*`([a-z0-9-]+)`.*\|\s*PENDING\s*\|\s*$/gm),
    ].map((m) => m[1]);
    expect(pending, `sources never assessed: ${pending.slice(0, 8).join(', ')}`).toEqual([]);
  });

  it('every unscoped monitored source is named in exactly one exception list', () => {
    const unnamed: string[] = [];
    const both: string[] = [];
    for (const source of monitored()) {
      if (source.evidenceScope) continue;
      const inAvail = (AVAILABILITY_ONLY as readonly string[]).includes(source.id);
      const inResid = source.id in CONTENT_RESIDUAL;
      if (inAvail && inResid) both.push(source.id);
      if (!inAvail && !inResid) unnamed.push(source.id);
    }
    expect(unnamed, `unscoped monitored sources named nowhere: ${unnamed.join(', ')}`).toEqual(
      [],
    );
    expect(both, `sources named in both exception lists: ${both.join(', ')}`).toEqual([]);
  });

  it('every named residual is a real, still-monitored, still-unscoped source', () => {
    for (const id of Object.keys(CONTENT_RESIDUAL)) {
      if (id.endsWith('-placeholder')) continue;
      const source = getSource(id);
      expect(source, `${id} is named as a residual but is not a source`).toBeDefined();
      expect(
        (source as { monitored?: boolean }).monitored,
        `${id} is named as a residual but is no longer monitored`,
      ).toBe(true);
      expect(
        source!.evidenceScope,
        `${id} now has a scope and should have left the residual list`,
      ).toBeUndefined();
    }
  });

  it('every residual states what the re-read found, not an absence of effort', () => {
    for (const [id, reason] of Object.entries(CONTENT_RESIDUAL)) {
      if (id.endsWith('-placeholder')) continue;
      expect(reason.length, `${id} has no stated blocker`).toBeGreaterThan(40);
      expect(
        /no time|not reached|todo|later|skipped|not researched/i.test(reason),
        `${id}'s reason is an absence of effort rather than a blocker: "${reason}"`,
      ).toBe(false);
    }
  });

  it('carries no placeholder entries into the record', () => {
    const placeholders = Object.keys(CONTENT_RESIDUAL).filter((id) => !getSource(id));
    expect(
      placeholders,
      `the residual list carries entries that name no source: ${placeholders.join(', ')}`,
    ).toEqual([]);
  });
});

describe('Wave 116 — the closure did not weaken what was already there', () => {
  it('every scope in the corpus names at least one anchor', () => {
    const empty = SOURCES.filter(
      (s) => s.evidenceScope && (s.evidenceScope.anchors?.length ?? 0) === 0,
    ).map((s) => s.id);
    expect(empty, `scopes naming nothing: ${empty.join(', ')}`).toEqual([]);
  });

  it('every anchor is within the bound the surface audit enforces', () => {
    const over = SOURCES.flatMap((s) =>
      (s.evidenceScope?.anchors ?? [])
        .filter((a) => a.length > 200)
        .map((a) => `${s.id}: ${a.length}`),
    );
    expect(over, `anchors longer than the audit bound: ${over.join(', ')}`).toEqual([]);
  });

  it('counts single-word anchors, and does not let the number grow', () => {
    /*
     * A SINGLE-WORD ANCHOR IS USUALLY WRONG AND SOMETIMES RIGHT, which is why this is a ratchet
     * rather than a prohibition. "E+W" and "N.I." are the extent markers legislation.gov.uk prints
     * against a section, and an earlier wave anchors on them precisely because a section losing its
     * extent marker is the change that matters. "Grenzschutz" is the statutory term a German
     * provision turns on.
     *
     * Others in the inherited corpus are weaker than that, and this programme did not re-read them,
     * so it has no standing to judge them one by one. What it can do is stop the number rising: any
     * wave that adds a single-word anchor has to change this constant, and changing it is the
     * visible act it ought to be.
     */
    const singles = SOURCES.flatMap((s) =>
      (s.evidenceScope?.anchors ?? [])
        .filter((a) => a.trim().split(/\s+/).length === 1)
        .map((a) => `${s.id}: "${a}"`),
    );
    expect(
      singles.length,
      `single-word anchors in the corpus: ${singles.length}. This number may fall and may not ` +
        `rise. ${singles.slice(0, 5).join(', ')}`,
    ).toBeLessThanOrEqual(30);
  });

  it('records why a zero was refused, and why availability-only is not a failure', () => {
    /*
     * MUTATION TESTING FOUND THIS. Nothing checked the reasoning at all, so the two paragraphs
     * that make 43 an honest number rather than an unfinished one could be deleted without a
     * single guard noticing — and they are exactly the prose a later summary would trim.
     *
     * The search is confined to the header comment, because a guard that reads its own file is
     * otherwise satisfied by the pattern in its own assertion. Wave 112 learned that one.
     */
    const self = readFileSync('tests/content/wave116-residual-closure.test.ts', 'utf8');
    const header = self.slice(0, self.indexOf('*/'));
    expect(header, 'the reason a zero was refused is no longer recorded').toMatch(
      /A zero here was reachable and would have been a lie/,
    );
    expect(header, 'the availability-only rationale is no longer recorded').toMatch(
      /observation-surface audit REFUSES an evidence scope/,
    );
    expect(header, 'the rule the migration turns on is no longer stated').toMatch(
      /an anchor is a statement about what the monitor must still[\s*]+find/,
    );
  });

  it('the ledger still states the size of the set it accounts for', () => {
    /*
     * Also found by mutation. The ledger's own header says how many sources it covers, and every
     * count in the programme record is measured against it. Softening that sentence to "some
     * monitored sources" makes the whole ledger unfalsifiable.
     */
    const ledger = readFileSync('docs/research/wave-114-evidence-scope-ledger.md', 'utf8');
    expect(ledger, 'the ledger no longer states how many sources it accounts for').toMatch(
      /\*\*141 monitored sources with no evidence scope\*\*/,
    );
  });

  it('the scoped set only grew', () => {
    /*
     * The migration adds scopes; it never removes one. Stated as a floor so that a later wave
     * cannot quietly drop a scope to make some other check pass.
     */
    const scoped = SOURCES.filter((s) => s.evidenceScope).length;
    expect(
      scoped,
      'the number of scoped sources fell below what this programme established',
    ).toBeGreaterThanOrEqual(200);
  });
});
