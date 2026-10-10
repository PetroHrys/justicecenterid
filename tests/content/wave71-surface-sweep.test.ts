import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { getSource } from '@/content/sources';
import { policyFor } from '@/monitoring/policy';
import { ROUTED_POLICE_INSTITUTIONS } from '@/content/police-institutions';

/**
 * Wave 71 — the sweep that retired a watchlist and reversed a decision.
 *
 * ---------------------------------------------------------------------------
 * WHAT THIS WAVE ACTUALLY PRODUCED
 * ---------------------------------------------------------------------------
 * Three recommendations were carried forward from Waves 66-70. Working them produced one
 * genuine improvement, one researched decline, and two corrections to earlier work — and the
 * corrections are the valuable part, because both were confident statements that measurement
 * turned out not to support.
 *
 *   1. The 31-source watchlist had nothing behind it. Two independent measurements found no
 *      churn anywhere in the monitored corpus, and the watchlist's own measure turned out to
 *      rank sources by how English their note was.
 *   2. Four sources were manual-only on a false premise. Their pages do serve the sentences
 *      they are cited for; one page's shape had been generalised to four others.
 *   3. A narrower official view of the UK legislation would have been quieter and would have
 *      stopped monitoring the extent, which is what three of four UK claims rest on.
 *   4. And the extent had never been monitored in the first place.
 *
 * These tests hold 2, 3 and 4. The first is a retirement, and it is held by the record.
 */

const RECORD = 'docs/monitoring/evidence-surfaces.md';
const prose = () => readFileSync(RECORD, 'utf8').replace(/\s+/g, ' ');

/**
 * Whether a source still watches the extent its claims rest on (revised in Wave 134).
 *
 * Until Wave 134 the only way was an anchor on the marker legislation.gov.uk prints beside the
 * heading ("E+W+S", "U.K."). The provision model reads the extent from the publisher's own data
 * instead, and a provision scope DECLARES the extent it relies on: a provision read with any other
 * extent is a scope not found. Both are the same promise; the second is checked against data
 * rather than against a printed label. The publisher's data writes the whole United Kingdom as
 * "E+W+S+N.I." where its page prints "U.K.".
 */
function watchesExtent(source: ReturnType<typeof getSource>, marker: string): boolean {
  const scope = source?.evidenceScope;
  if (!scope) return false;
  if (scope.mode === 'provision') {
    return scope.extent === (marker === 'U.K.' ? 'E+W+S+N.I.' : marker);
  }
  return (scope.anchors ?? []).includes(marker);
}

const UK_SECTIONS: Record<string, string> = {
  'uk-rtsa-2003-s31': 'E+W+S',
  'uk-energy-act-2004-s56': 'E+W+S',
  'uk-cca-2013-s1': 'U.K.',
  'uk-cca-2013-s5': 'U.K.',
  'uk-cca-2013-s10': 'U.K.',
};

const NORWEGIAN_UNITS = [
  'no-kripos',
  'no-okokrim',
  'no-utrykningspolitiet',
  'no-nasjonalt-id-senter',
];

describe('Wave 71 — the extent is watched, not merely asserted', () => {
  it('every UK section anchors on the extent its claims rest on', () => {
    /*
     * The gap this closed. Since Wave 69 the corpus has asserted "the section is shown as
     * extending to E+W+S" as evidence for three separate claims, and nothing checked that the
     * marker was still on the page. The anchors were provision text only, so a section whose
     * extent changed would have compared clean.
     */
    for (const [id, extent] of Object.entries(UK_SECTIONS)) {
      const source = getSource(id)!;
      expect(source, `${id} is gone`).toBeDefined();
      expect(
        watchesExtent(source, extent),
        `${id} no longer anchors on the extent it asserts`,
      ).toBe(true);
    }
  });

  it('the extent anchored matches the extent the institution claims', () => {
    /*
     * The two must agree, or the monitor is proving the presence of a marker the corpus does
     * not rely on. BTP and the CNC claim Great Britain; the NCA claims the United Kingdom.
     */
    const claimed: Record<string, string> = {
      'british-transport-police': 'E+W+S',
      'civil-nuclear-constabulary': 'E+W+S',
      'national-crime-agency': 'U.K.',
    };
    for (const [slug, marker] of Object.entries(claimed)) {
      const scope = ROUTED_POLICE_INSTITUTIONS.find((i) => i.slug === slug)!.systemScope!;
      expect(scope.statutoryExtent, `${slug} states an extent that is not ${marker}`).toContain(
        marker,
      );
      const anchored = scope.sources
        .map((id) => getSource(id))
        .filter((s) => watchesExtent(s, marker));
      expect(
        anchored.length,
        `${slug} claims ${marker} but cites no source that watches it`,
      ).toBeGreaterThan(0);
    }
  });

  it('no UK section is observed at a narrower view that drops the extent', () => {
    /*
     * The declined migration, asserted rather than trusted to memory. `/data.html` is smaller,
     * cleaner, on the same host, and carries the extent only as an attribute — which
     * normalization strips. Pointing an observation there would buy quiet by un-watching the
     * fact.
     */
    /*
     * REVISITED IN WAVE 134, on the evidence this guard was written against. `/data.html` carries
     * the extent only as an attribute the HTML normalizer strips, and that is still refused. The
     * XML route is different in kind: the provision model reads `RestrictExtent` as data, folds it
     * into the fingerprint, and checks it against the extent the scope declares
     * (docs/research/wave-133-legislation-evidence-model.md). So `/data.xml` is allowed exactly
     * when the source is read by that model and declares its extent; every other view stays out.
     */
    for (const id of Object.keys(UK_SECTIONS)) {
      const source = getSource(id)!;
      for (const url of [source.url, source.observationUrl]) {
        if (!url) continue;
        if (
          /\/data\.xml$/.test(url) &&
          source.evidenceScope?.mode === 'provision' &&
          source.evidenceScope.extent !== undefined
        ) {
          continue;
        }
        expect(url, `${id} is observed at a view that cannot show the extent`).not.toMatch(
          /\/data\.(html|xml|akn)$/,
        );
      }
    }
  });
});

describe('Wave 71 — the four recovered Norwegian sources', () => {
  it('each is observed for availability, and carries no content fingerprint', () => {
    /*
     * THE THIRD ANSWER, and the one the measurement actually supports.
     *
     * Wave 68 made these manual-only for a reason that was false. Wave 71 first moved them to
     * `body` with anchors, which was right about the text being served and wrong about whether
     * it can be compared: four consecutive fetches of each page produce two distinct
     * fingerprints of identical length, because the site streams its chrome and its content in
     * whichever order resolves first.
     *
     * Availability is neither of those. It fetches — so a moved or deleted page is still
     * caught, which manual-only threw away — and it compares nothing, because a fingerprint
     * over a non-deterministically ordered region is a coin flip.
     */
    for (const id of NORWEGIAN_UNITS) {
      const source = getSource(id)!;
      expect(source, `${id} is gone`).toBeDefined();
      expect(policyFor(source).mode, `${id} is being compared again`).toBe('availability');
      expect(
        source.evidenceScope,
        `${id} declares a scope, which an availability source cannot use`,
      ).toBeUndefined();
    }
  });

  it('an availability source expects the content type it actually serves', () => {
    /*
     * The bug this would otherwise have. Availability mode was built for PDFs and expected
     * `application/pdf`; an HTML page in availability mode would have reported
     * `unsupported-content` on every single run, which is a broken monitor wearing the costume
     * of a working one.
     */
    for (const id of NORWEGIAN_UNITS) {
      const types = policyFor(getSource(id)!).expectedContentTypes;
      expect(types, `${id} expects a media type it will never be sent`).toContain('text/html');
    }
  });

  it('their notes record the ordering measurement, not a guess', () => {
    for (const id of NORWEGIAN_UNITS) {
      const note = getSource(id)!.note ?? '';
      /*
       * Stated in the note's own register. A source note is read by editors and rendered to
       * readers, so it describes the DOCUMENT — its prose is served, its order is not stable —
       * and not this platform's machinery. The monitoring vocabulary belongs in the monitoring
       * record, and a guard elsewhere refuses it here.
       */
      expect(note, `${id} no longer says its prose IS served`).toMatch(/prose IS served/i);
      expect(note, `${id} no longer records the ordering finding`).toMatch(
        /order in which the server emits the page differs between requests/i,
      );
    }
  });

  it('none of them carries a fingerprint at all, let alone the empty one', () => {
    const baseline = JSON.parse(readFileSync('data/monitoring/baseline.json', 'utf8')) as {
      entries: Record<string, { fingerprint?: string; outcome?: string }>;
    };
    for (const id of NORWEGIAN_UNITS) {
      const entry = baseline.entries[id];
      expect(entry, `${id} has no accepted baseline`).toBeDefined();
      expect(entry!.outcome, `${id} was accepted as content again`).toBe(
        'availability-observed',
      );
      expect(entry!.fingerprint, `${id} carries a fingerprint it cannot honestly have`).toBe(
        undefined,
      );
    }
  });

  it('the organisation index keeps its body scope, because it was measured too', () => {
    /* Four fetches, one fingerprint: its served body is navigation, emitted deterministically. */
    const source = getSource('no-politiet-organisasjonen')!;
    expect(policyFor(source).mode).toBe('content');
    expect(source.evidenceScope?.mode).toBe('body');
  });
});

describe('Wave 71 — the retired watchlist stays retired', () => {
  it('records both measurements, and that they found nothing', () => {
    /*
     * A retirement is the easiest kind of decision to reverse by accident: the next person
     * meets the same weak proxy, gets the same 31 sources, and works them. What stops that is
     * not the conclusion but the numbers behind it.
     */
    const text = prose();
    expect(text, 'the retirement of the watchlist is gone').toMatch(
      /The 31-source watchlist: RETIRED/,
    );
    expect(text, 'the high-frequency measurement is gone').toMatch(
      /\*\*Differed between the two probes\*\* \| \*\*0\*\*/,
    );
    expect(text, 'the history-ring measurement is gone').toMatch(/2 superseded \| 2/);
    expect(text, 'the reason the proxy was weak is gone').toMatch(
      /measures translation, not volatility/,
    );
  });

  it('states what the measurement does not establish', () => {
    /*
     * Two probes minutes apart rule out per-request volatility and say nothing about a page
     * that changes monthly. A retirement that omitted that would be a stronger claim than the
     * evidence supports.
     */
    expect(prose(), 'the limits of the measurement are no longer stated').toMatch(
      /say nothing about a page that changes once a month/,
    );
  });

  it('keeps the decline of the narrower legislation view, with its reason', () => {
    const text = prose();
    expect(text, 'the declined migration is gone').toMatch(/content-only views: DECLINED/);
    expect(text, 'the reason for the decline is gone').toMatch(
      /removing the monitored status of the\s?\*{0,2}\s?fact the claims rest on/,
    );
  });
});
