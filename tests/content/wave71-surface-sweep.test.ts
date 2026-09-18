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
        source.evidenceScope?.anchors ?? [],
        `${id} no longer anchors on the extent it asserts`,
      ).toContain(extent);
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
        .filter((s) => s?.evidenceScope?.anchors?.includes(marker));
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
    for (const id of Object.keys(UK_SECTIONS)) {
      const source = getSource(id)!;
      for (const url of [source.url, source.observationUrl]) {
        if (!url) continue;
        expect(url, `${id} is observed at a view that cannot show the extent`).not.toMatch(
          /\/data\.(html|xml|akn)$/,
        );
      }
    }
  });
});

describe('Wave 71 — the four recovered Norwegian sources', () => {
  it('each is observed, on the body, anchored on its own quoted sentence', () => {
    for (const id of NORWEGIAN_UNITS) {
      const source = getSource(id)!;
      expect(source, `${id} is gone`).toBeDefined();
      expect(policyFor(source).mode, `${id} went back to manual-only`).toBe('content');
      expect(source.evidenceScope?.mode, `${id} lost its body scope`).toBe('body');
      const anchors = source.evidenceScope?.anchors ?? [];
      expect(
        anchors.length,
        `${id} is observed with nothing proving the region`,
      ).toBeGreaterThan(0);
      /*
       * The anchor has to be the EVIDENCE, not the unit's name. A name appears in the
       * navigation of every page on the site; the quoted sentence appears only where the claim
       * does, which is the whole point of anchoring.
       */
      const longest = anchors.reduce((a, b) => (a.length >= b.length ? a : b));
      expect(
        longest.length,
        `${id} anchors only on short strings, which navigation would satisfy`,
      ).toBeGreaterThan(30);
      /*
       * The explanation has to be ABOUT the region choice. A bare /body/i match is satisfied by
       * ordinary prose — one of these notes calls its subject "the police's specialist body for
       * developing methods" — so the note must name what it is NOT using as well, which is the
       * only way to explain the choice at all.
       */
      const note = source.note ?? '';
      expect(
        /body/i.test(note) && note.includes('<main>'),
        `${id} does not explain why it reads the body rather than the marked main region`,
      ).toBe(true);
    }
  });

  it('each quoted anchor actually appears in the note it is drawn from', () => {
    /*
     * An anchor is supposed to be the sentence the citation quotes. If the two drift apart, the
     * monitor proves the presence of something the corpus is not relying on — which looks like
     * evidence and is not.
     */
    for (const id of NORWEGIAN_UNITS) {
      const source = getSource(id)!;
      const note = source.note ?? '';
      const quoted = (source.evidenceScope?.anchors ?? []).filter((a) => a.length > 30);
      for (const anchor of quoted) {
        expect(
          note.includes(anchor),
          `${id} anchors on a sentence its own note does not quote: "${anchor.slice(0, 48)}…"`,
        ).toBe(true);
      }
    }
  });

  it('none of them still carries the fingerprint of an empty document', () => {
    const baseline = JSON.parse(readFileSync('data/monitoring/baseline.json', 'utf8')) as {
      entries: Record<string, { fingerprint?: string }>;
    };
    for (const id of NORWEGIAN_UNITS) {
      const entry = baseline.entries[id];
      expect(entry, `${id} has no accepted baseline`).toBeDefined();
      expect(entry!.fingerprint, `${id} fingerprints nothing again`).not.toBe(
        'd33522d1172cf75fa7cfd66afb2d28b89623366bc8d32097171f6e57e6015984',
      );
    }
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
