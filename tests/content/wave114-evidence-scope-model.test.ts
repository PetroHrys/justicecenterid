import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { SOURCES, getSource } from '@/content/sources';

/**
 * Wave 114 — the evidence-scope model, and the ratchet that measures it.
 *
 * ---------------------------------------------------------------------------
 * WHAT AN ANCHOR IS FOR
 * ---------------------------------------------------------------------------
 * Wave 112 counted 141 monitored sources with no `evidenceScope` and found that each was being
 * monitored with the default document mode and an empty anchor list — a check that reports success
 * having verified nothing. The number was stated and ratcheted rather than closed, because closing
 * it badly is easy and closing it well is a corpus migration.
 *
 * An anchor is a statement about WHAT THE MONITOR MUST STILL FIND. It is not a syntactic device for
 * lowering a counter. The test of a good anchor is counterfactual: if the document stopped
 * supporting the proposition this platform published from it, would the anchor go with it?
 *
 * That rules out the cheap candidates, and the pilot met every one of them in the wild:
 *
 *   - NAVIGATION. de-bundespolizei-home's note said the force "sits within the Bundesministerium
 *     des Innern". The ministry's name IS on the page — as one entry in a list of onward links
 *     beside Frontex and the federal portal. A link is not a statement, and an anchor a link
 *     satisfies would have gone on passing while the claim lost its evidence. The claim was
 *     narrowed; the anchor is what the force says about its own tasks.
 *
 *   - METADATA. es-policia-nacional-home redirects to a cookie interstitial whose entire served
 *     text is boilerplate plus the page's own meta description. "Dirección General de la Policía de
 *     España" appears there and means nothing about the portal's content.
 *
 *   - A TABLE OF CONTENTS. ca-rcmp-act and ie-garda-act-2005 both cited a statute's landing page
 *     and quoted provisions that were never on it. Both publishers link their own text; both
 *     records now cite the page that carries the words.
 *
 * ---------------------------------------------------------------------------
 * MODE IS READ FROM THE DOCUMENT, NOT CHOSEN FOR CONVENIENCE
 * ---------------------------------------------------------------------------
 * `document` narrows to `<main>` when there is one and falls back to `<body>` when there is not, so
 * it is correct for most publishers and wrong in two situations: an empty `<main>` (Wave 109 found
 * two), and content deliberately rendered outside it. `body` is honest in those cases and costs
 * navigation and chrome inside the observed region, which is why the surface audit makes a record
 * argue for it against `<main>` in its own note.
 *
 * NO NEW MODE WAS INTRODUCED. Nothing in the pilot needed a region the two existing modes could not
 * describe, and a third mode would have to be proved by real documents rather than by convenience.
 *
 * ---------------------------------------------------------------------------
 * WHAT WAS REJECTED
 * ---------------------------------------------------------------------------
 *   - Deriving anchors from source notes without re-reading the source. The notes are where the
 *     errors are: three of five pilot sources had notes quoting text their pages no longer carried.
 *   - Assigning `document` mechanically to all 141. It would have been right most of the time and
 *     silently wrong where it mattered.
 *   - Flipping `monitored` to false to lower the count.
 *   - Using page titles, organisation names or country names as anchors.
 *
 * ---------------------------------------------------------------------------
 * THE RATCHET
 * ---------------------------------------------------------------------------
 * One authoritative ceiling, expressed as a literal in its own assertion so that raising the
 * constant cannot satisfy its own bound — the defect Wave 112's mutation testing found. 141 stays
 * in prose as the Wave 112 starting fact; the ceiling below is the live one.
 */

const monitored = () => SOURCES.filter((s) => (s as { monitored?: boolean }).monitored);
const unscoped = () => monitored().filter((s) => !s.evidenceScope);

/**
 * The live ceiling on monitored sources carrying no evidence scope.
 *
 * MAY FALL. MAY NOT RISE. Wave 112 set it at 141; each wave that re-reads sources lowers it to the
 * real residual count. There is exactly one of these constants in the corpus.
 */
/*
 * LOWERED TO 14 BY WAVE 132, which gave the nine monitored PDFs evidence scopes read against their
 * extracted text, after Wave 130 approved and Wave 131 built a bounded extractor. None was closed by
 * flipping `monitored`; each was observed live and its baseline accepted on its own.
 *
 * LOWERED TO 23 BY WAVE 128, which resolved thirteen more. Wave 127 had taken it to 36 by closing
 * the client-rendered family; this wave closed the claim/address family the same way, by re-reading
 * every page rather than by weakening what a residual has to say.
 *
 * Twelve of the thirteen had a blocker that was simply not true of the page today, and the
 * thirteenth — ca-opp-who-we-are — was carried because a host did not answer during an earlier
 * programme and answers now. Both are facts with dates on them, which is why they were re-read.
 *
 * The number is the ledger's open rows, not a target chosen to fit. The guard below is what makes
 * that true: a ceiling above the ledger is a ceiling that was loosened rather than lowered.
 *
 * LOWERED TO 12 BY WAVE 146, which re-read the nine residuals Wave 128 left and found two that now
 * carry their claim: Comité P, recorded as refusing, had been served to the monitor all along; and Politiskolen's
 * default region names the two centres its record cites.
 */
export const UNSCOPED_MONITORED_CEILING = 12;

describe('Wave 114 — the ratchet measures the real thing', () => {
  it('counts monitored sources carrying no evidence scope', () => {
    const without = unscoped();
    expect(
      without.length,
      `monitored sources with no evidence scope: ${without.length}. Each is observed with the ` +
        `default document mode and an empty anchor list, so its scope check reports success having ` +
        `verified nothing.`,
    ).toBeLessThanOrEqual(UNSCOPED_MONITORED_CEILING);
  });

  it('cannot be loosened instead of lowered', () => {
    /*
     * Wave 112 found that `count <= CONSTANT` is satisfied by raising the constant, and answered it
     * with a literal bound. MUTATION TESTING SHOWED THAT WAS NOT ENOUGH: editing the constant and
     * the literal together passes, and the two edits sit four lines apart.
     *
     * So the ceiling is answerable to EVIDENCE instead. The ledger accounts for all 141 starting
     * offenders individually, and a source is only still unscoped if its row says so. The ceiling
     * may not exceed the number of rows that have not been closed — which means raising it requires
     * un-closing ledger rows, and that is a claim about research rather than a number.
     */
    const ledger = readFileSync('docs/research/wave-114-evidence-scope-ledger.md', 'utf8');
    const rows = [
      ...ledger.matchAll(/^\|\s*\d+\s*\|\s*`[a-z0-9-]+`.*\|\s*([A-Z]+)\s*\|\s*$/gm),
    ];
    const OPEN = new Set(['PENDING', 'RESIDUAL', 'RECLASSIFIED']);
    const open = rows.filter((m) => OPEN.has(m[1]!)).length;
    expect(
      rows.length,
      'the ledger no longer carries a status for every starting offender',
    ).toBe(141);
    expect(
      UNSCOPED_MONITORED_CEILING,
      `the ratchet (${UNSCOPED_MONITORED_CEILING}) exceeds the ledger's own open rows (${open}) — ` +
        `it was loosened rather than lowered`,
    ).toBeLessThanOrEqual(open);
    expect(UNSCOPED_MONITORED_CEILING, 'the ratchet was removed').toBeGreaterThanOrEqual(0);
  });

  it('is the only live ceiling in the corpus', () => {
    /*
     * Two competing "current" constants is how a ratchet stops meaning anything: one gets lowered,
     * the other keeps passing, and nobody can say which is the number. Wave 112's constant is
     * superseded by this one and must no longer be asserted against live data.
     */
    const old = readFileSync('tests/content/wave112-queue-closure.test.ts', 'utf8');
    expect(
      old,
      'the superseded Wave 112 ceiling is still asserted against live data',
    ).not.toMatch(/const SOURCES_WITHOUT_A_SCOPE_AT_WAVE_112\s*=/);
  });

  it('refuses a monitored source that declares a scope naming nothing', () => {
    const declared = monitored().filter(
      (s) => s.evidenceScope && (s.evidenceScope.anchors?.length ?? 0) === 0,
    );
    expect(
      declared.map((s) => s.id),
      'a monitored source declares a scope with no anchors, which verifies nothing',
    ).toEqual([]);
  });

  it('every declared scope uses a mode the monitor implements', () => {
    for (const source of SOURCES) {
      if (!source.evidenceScope) continue;
      /*
       * `provision` is implemented by src/monitoring/clml.ts since Wave 133, and
       * `statute-fragments` by src/monitoring/esbirka.ts since Wave 159 — first used by enrolled
       * sources in Wave 160, once the reader had read the live service.
       */
      expect(
        ['document', 'body', 'provision', 'statute-fragments'],
        `${source.id} declares an unimplemented scope mode`,
      ).toContain(source.evidenceScope.mode);
    }
  });
});

describe('Wave 114 — the pilot proves the method before it is applied at scale', () => {
  const PILOT = [
    'es-lofcs',
    'it-carabinieri-compiti-funzioni-dipendenze',
    'de-bundespolizei-home',
    'ca-rcmp-act',
    'ie-garda-act-2005',
  ] as const;

  it.each(PILOT)('%s carries a scope with claim-bearing anchors', (id) => {
    const source = getSource(id)!;
    expect(source.evidenceScope, `${id} has no evidence scope`).toBeDefined();
    const anchors = source.evidenceScope!.anchors ?? [];
    expect(anchors.length, `${id} declares a scope naming nothing`).toBeGreaterThan(0);
    for (const anchor of anchors) {
      expect(
        anchor.length,
        `${id} anchor is too short to be claim-bearing: "${anchor}"`,
      ).toBeGreaterThan(20);
      expect(
        anchor.split(/\s+/).length,
        `${id} anchor is a name or label rather than a claim: "${anchor}"`,
      ).toBeGreaterThan(3);
    }
  });

  it.each(PILOT)('%s records that it was re-read, and when', (id) => {
    const source = getSource(id)!;
    expect(source.verificationMethod, `${id} was not read`).toBe('content-confirmed');
    expect(source.retrievalRoute, `${id} does not record how it was retrieved`).toBe(
      'automated',
    );
    expect(source.verifiedOn, `${id} was scoped without being re-verified`).toBe('2026-09-19');
  });

  it('no pilot anchor is a bare organisation, country or page name', () => {
    /*
     * The cheapest wrong anchor. Every one of these would survive a page that had stopped saying
     * anything this platform published from it.
     */
    const FORBIDDEN = [
      'Bundespolizei',
      'An Garda Síochána',
      'Royal Canadian Mounted Police',
      'Arma dei Carabinieri',
      'Cuerpo Nacional de Policía',
      'Canada',
      'Ireland',
      'España',
    ];
    for (const id of PILOT) {
      for (const anchor of getSource(id)!.evidenceScope!.anchors ?? []) {
        expect(
          FORBIDDEN.includes(anchor.trim()),
          `${id} anchors on a bare name: "${anchor}"`,
        ).toBe(false);
      }
    }
  });

  it('records the corrections the re-read forced, rather than silently repointing', () => {
    /*
     * Three of five pilot sources had a note quoting text their cited page did not carry. A URL
     * changed without the record saying why is indistinguishable from a URL changed to make a
     * check pass.
     */
    expect(getSource('ca-rcmp-act')!.note!, 'the Canadian narrowing is unrecorded').toMatch(
      /THIS RECORD WAS RE-READ AND NARROWED/,
    );
    expect(
      getSource('ca-rcmp-act')!.note!,
      'the record no longer says s.20 is unestablished at this address',
    ).toMatch(/S\.20\(1\) IS NOT ESTABLISHED AT THIS ADDRESS/);
    expect(
      getSource('ie-garda-act-2005')!.note!,
      'the Irish re-addressing is unrecorded',
    ).toMatch(/THIS RECORD WAS RE-READ AND RE-ADDRESSED/);
    expect(
      getSource('de-bundespolizei-home')!.note!,
      'the German narrowing is unrecorded',
    ).toMatch(/THIS RECORD WAS NARROWED ON RE-READING/);
    expect(
      getSource('de-bundespolizei-home')!.note!,
      'the reason a navigation link is not evidence is gone',
    ).toMatch(/it is NAVIGATION, not a statement/);
  });

  it('keeps the corrected addresses that the re-read established', () => {
    /*
     * MUTATION TESTING FOUND THIS GAP. Nothing checked the URLs, so a corrected address could
     * revert to the landing page it was corrected away from and every other guard would still
     * pass — the anchors would simply stop being found, which is a monitoring finding rather than
     * a test failure, and monitoring findings are not read on the day they appear.
     */
    expect(
      getSource('ca-rcmp-act')!.url,
      'the Canadian record reverted to the landing page',
    ).toBe('https://laws-lois.justice.gc.ca/eng/acts/R-10/page-1.html');
    expect(
      getSource('ie-garda-act-2005')!.url,
      'the Irish record reverted to the enacted page',
    ).toBe('https://revisedacts.lawreform.ie/eli/2005/act/20/revised/en/html');
  });

  it('does not widen any claim to fit the page that was found', () => {
    /*
     * The opposite failure to narrowing, and the more tempting one: a corrected address often
     * serves MORE than the old one, and the record must not grow to match it.
     */
    const ie = getSource('ie-garda-act-2005')!.note!;
    expect(ie, 'the origin facts were re-attributed away from the Act').toMatch(
      /THE ORIGIN FACTS ARE NOT IN THE ACT/,
    );
    expect(
      /the Civic Guard was formed in 1922 and renamed An Garda Síochána in 1923\)/.test(ie),
      'the record still claims the origin facts from the Act',
    ).toBe(false);
  });
});

describe('Wave 114 — the ledger accounts for every starting offender', () => {
  const LEDGER = 'docs/research/wave-114-evidence-scope-ledger.md';

  it('lists 141 individually numbered sources', () => {
    const ledger = readFileSync(LEDGER, 'utf8');
    const numbered = [...ledger.matchAll(/^\|\s*(\d+)\s*\|\s*`([a-z0-9-]+)`/gm)];
    expect(numbered.length, 'the ledger no longer accounts for every starting offender').toBe(
      141,
    );
    const ids = new Set(numbered.map((m) => m[2]));
    expect(ids.size, 'the ledger lists a source twice').toBe(141);
  });

  it('every ledger entry names a real source', () => {
    const ledger = readFileSync(LEDGER, 'utf8');
    const ids = [...ledger.matchAll(/^\|\s*\d+\s*\|\s*`([a-z0-9-]+)`/gm)].map((m) => m[1]!);
    const unknown = ids.filter((id) => !getSource(id));
    expect(
      unknown,
      `the ledger names sources that do not exist: ${unknown.join(', ')}`,
    ).toEqual([]);
  });

  it('agrees with the corpus about which rows are closed', () => {
    /*
     * MUTATION TESTING FOUND THIS. The ceiling is answerable to the ledger's open rows, which stops
     * it being RAISED — but nothing stopped the ledger drifting the other way. A row flipped back
     * to PENDING makes the open count larger and every bound still passes, while the ledger now
     * says research is outstanding that has in fact been done.
     *
     * So the ledger and the corpus must agree exactly: a starting offender is marked RESOLVED if
     * and only if it now carries a scope. The ledger is evidence, and evidence that can drift
     * without failing is decoration.
     */
    const ledger = readFileSync(LEDGER, 'utf8');
    const rows = [
      ...ledger.matchAll(/^\|\s*\d+\s*\|\s*`([a-z0-9-]+)`.*\|\s*([A-Z]+)\s*\|\s*$/gm),
    ];
    const disagreements: string[] = [];
    for (const [, id, status] of rows) {
      const scoped = Boolean(getSource(id!)?.evidenceScope);
      const closed = status === 'RESOLVED' || status === 'CORRECTED';
      if (scoped !== closed) {
        disagreements.push(
          `${id}: ledger says ${status}, corpus says ${scoped ? 'scoped' : 'unscoped'}`,
        );
      }
    }
    expect(
      disagreements,
      `the ledger and the corpus disagree: ${disagreements.slice(0, 6).join('; ')}`,
    ).toEqual([]);
  });

  it('records the re-read triage rather than only the outcome', () => {
    /*
     * "141 sources were fixed" is a claim nobody can check. What each re-read FOUND is the part a
     * later wave needs, and it is the part a summary drops.
     */
    const ledger = readFileSync(LEDGER, 'utf8');
    for (const cls of [
      'CANDIDATE-IN-DOCUMENT',
      'QUOTATIONS-ABSENT',
      'NOTE-CARRIES-NO-QUOTATION',
      'CANDIDATE-IN-BODY-ONLY',
    ]) {
      expect(ledger, `the ${cls} class is no longer recorded`).toContain(cls);
    }
  });

  it('states that source bodies are not stored', () => {
    expect(
      readFileSync(LEDGER, 'utf8'),
      'the ledger no longer says it stores no source bodies',
    ).toMatch(/Source bodies are never stored/);
  });
});
