import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { SOURCES, getSource } from '@/content/sources';
import { UNSCOPED_MONITORED_CEILING } from './wave114-evidence-scope-model.test';

/**
 * Wave 128 — the claim/address family, and a final state for every one of the twenty-nine.
 *
 * ---------------------------------------------------------------------------
 * THE RESULT
 * ---------------------------------------------------------------------------
 * Thirteen more residuals resolved. Twelve of them had a blocker that is simply not true of the
 * page today: the sentence the record cites is served, as prose, to a plain direct request, in the
 * default region. The thirteenth was carried because a host did not answer during an earlier
 * programme, and answers now.
 *
 * Across Waves 127 and 128 the inherited twenty-nine end at 20 RESOLVED, 9 RESIDUAL, 0 PENDING.
 *
 * ---------------------------------------------------------------------------
 * THE TWO THAT WERE NOT SIMPLY WRONG
 * ---------------------------------------------------------------------------
 * `se-polismuseet-samlingar` and `fi-poliisimuseo-in-brief` objected to anchoring on MUTABLE
 * COLLECTION COUNTS, and that objection was right — a count changes without the document changing,
 * so it is a bad anchor. What did not follow is that there was nothing else to anchor on. Both
 * pages carry a stable sentence beside the count.
 *
 * The guards below therefore check something sharper than "these are resolved": they check that
 * neither scope anchors on a number. Resolving them by anchoring on the count would have satisfied
 * the ratchet and reintroduced the exact defect the residual identified.
 *
 * ---------------------------------------------------------------------------
 * AND THE ONE THAT WAS ABOUT THE HARNESS
 * ---------------------------------------------------------------------------
 * `ca-opp-who-we-are` was reported unreachable by an ad-hoc research harness — node's own `fetch`
 * failing with a redirect error — while curl, the repository's fetcher and the monitor all
 * retrieved it cleanly. A residual recorded from a harness failure is a residual about the wrong
 * thing, and that is plausibly how at least one of these entries was written.
 */

const RECORD = 'docs/research/wave-128-claim-address-residuals.md';
const LEDGER = 'docs/research/wave-114-evidence-scope-ledger.md';
const RESIDUAL_FILE = 'tests/content/wave116-residual-closure.test.ts';

/** The twenty-nine content residuals this programme inherited. */
const INHERITED = [
  'au-afp-act',
  'ar-forces',
  'nz-police-eligibility',
  'ie-garda-about-us',
  'es-policia-nacional-home',
  'us-chp-about',
  'au-victoria-police-about',
  'es-ertzaintza-home',
  'nz-police-about-us',
  'au-victoria-police-museum',
  'ca-rcmp-heritage-centre-national-museum',
  'es-museo-guardia-civil',
  'es-centro-fotografia-historica-guardia-civil',
  'se-polismuseet-samlingar',
  'fi-poliisimuseo-in-brief',
  'uk-scotland-police-recruitment-portal',
  'uk-ni-policing-board-psni-recruitment',
  'us-ny-state-police',
  'us-secret-service-about',
  'us-postal-inspection-about',
  'us-park-police-about',
  'uk-cnc-about',
  'ca-opp-who-we-are',
  'lu-police-about',
  'be-comite-p-home',
  'ro-politia-de-frontiera-atributii',
  'lv-policijas-koledza-par-mums',
  'fi-polamk-site',
  'dk-politiskolen',
] as const;

/** Resolved by Wave 128. */
const RESOLVED_HERE = [
  'us-chp-about',
  'au-victoria-police-museum',
  'ca-rcmp-heritage-centre-national-museum',
  'es-museo-guardia-civil',
  'se-polismuseet-samlingar',
  'fi-poliisimuseo-in-brief',
  'uk-ni-policing-board-psni-recruitment',
  'us-ny-state-police',
  'us-secret-service-about',
  'us-postal-inspection-about',
  'us-park-police-about',
  'lu-police-about',
  'ca-opp-who-we-are',
] as const;

/** The nine that ended the Wave 128 programme still residual. */
const WAVE_128_RESIDUAL = [
  'ar-forces',
  'es-policia-nacional-home',
  'es-ertzaintza-home',
  'ie-garda-about-us',
  'au-victoria-police-about',
  'nz-police-about-us',
  'fi-polamk-site',
  'dk-politiskolen',
  'be-comite-p-home',
] as const;

/*
 * WAVE 146 re-read the nine and resolved two. Comité P had been recorded as refusing (403), yet
 * the monitor's own accepted observation of 2026-09-17 had been served the page with the same
 * fingerprint it carries today; it states its role in Dutch and in French; Politiskolen's
 * default region names the two education centres its record cites. The other seven remain, each
 * with its blocker re-measured. The nine stay listed above because that is what Wave 128 found.
 */
const RESOLVED_BY_WAVE_146 = ['be-comite-p-home', 'dk-politiskolen'] as const;

const STILL_RESIDUAL = WAVE_128_RESIDUAL.filter(
  (id) => !(RESOLVED_BY_WAVE_146 as readonly string[]).includes(id),
);

describe('Wave 128 — every inherited residual ends in exactly one final state', () => {
  it('the inherited set is still twenty-nine, and every one is still a source', () => {
    expect(INHERITED.length, 'the inherited set changed size').toBe(29);
    expect(new Set(INHERITED).size, 'the inherited set contains a duplicate').toBe(29);
    for (const id of INHERITED) {
      expect(
        getSource(id),
        `${id} stopped being a source instead of reaching a state`,
      ).toBeDefined();
    }
  });

  it('each is either resolved with a scope or still named as a residual — never both, never neither', () => {
    /*
     * The whole point of a final state. A source in both places claims two contradictory things
     * about itself; a source in neither has quietly left the accounting.
     */
    const residualFile = readFileSync(RESIDUAL_FILE, 'utf8');
    const both: string[] = [];
    const neither: string[] = [];
    for (const id of INHERITED) {
      const named = residualFile.includes(`  '${id}':`);
      const scoped = Boolean(getSource(id)?.evidenceScope);
      if (named && scoped) both.push(id);
      if (!named && !scoped) neither.push(id);
    }
    expect(both, `named as a residual while carrying a scope: ${both.join(', ')}`).toEqual([]);
    expect(neither, `neither resolved nor recorded as residual: ${neither.join(', ')}`).toEqual(
      [],
    );
  });

  it('twenty were resolved here and two more since, and the rest remain', () => {
    const residualFile = readFileSync(RESIDUAL_FILE, 'utf8');
    const remaining = INHERITED.filter((id) => residualFile.includes(`  '${id}':`));
    expect(
      remaining.slice().sort(),
      'the surviving residual set is not the expected one',
    ).toEqual(STILL_RESIDUAL.slice().sort());
    expect(STILL_RESIDUAL.length).toBe(WAVE_128_RESIDUAL.length - RESOLVED_BY_WAVE_146.length);
    expect(INHERITED.length - remaining.length, 'the resolved count is not twenty-two').toBe(
      22,
    );
  });

  it('the ledger agrees, and leaves nothing PENDING', () => {
    const ledger = readFileSync(LEDGER, 'utf8');
    const rows = [
      ...ledger.matchAll(/^\|\s*\d+\s*\|\s*`([a-z0-9-]+)`.*\|\s*([A-Z-]+)\s*\|\s*$/gm),
    ];
    expect(rows.length, 'the ledger no longer accounts for every starting offender').toBe(141);
    expect(
      rows.filter((m) => m[2] === 'PENDING').map((m) => m[1]),
      'a ledger row is PENDING at the end of the programme',
    ).toEqual([]);
    const status = new Map(rows.map((m) => [m[1]!, m[2]!]));
    for (const id of RESOLVED_HERE) {
      expect(status.get(id), `${id} is resolved in the corpus but not in the ledger`).toBe(
        'RESOLVED',
      );
    }
    for (const id of STILL_RESIDUAL) {
      expect(status.get(id), `${id} left RESIDUAL in the ledger without being resolved`).toBe(
        'RESIDUAL',
      );
    }
    for (const id of RESOLVED_BY_WAVE_146) {
      expect(status.get(id), `${id} is resolved in the corpus but not in the ledger`).toBe(
        'RESOLVED',
      );
    }
  });
});

describe('Wave 128 — the thirteen resolutions are real', () => {
  it('every one declares a scope that names claim-bearing text', () => {
    for (const id of RESOLVED_HERE) {
      const anchors = getSource(id)!.evidenceScope?.anchors ?? [];
      expect(anchors.length, `${id} was resolved without naming anything`).toBeGreaterThan(0);
      for (const anchor of anchors) {
        expect(
          anchor.length,
          `${id} declares an anchor over the audit bound`,
        ).toBeLessThanOrEqual(200);
        expect(
          anchor.trim().split(/\s+/).length,
          `${id} was resolved on a single-word anchor: "${anchor}"`,
        ).toBeGreaterThan(1);
      }
    }
  });

  it('each records that its own earlier reading failed', () => {
    for (const id of RESOLVED_HERE) {
      if (id === 'ca-opp-who-we-are') continue;
      expect(
        getSource(id)!.note ?? '',
        `${id} resolved its residual without saying the earlier reading failed`,
      ).toMatch(/THE EARLIER READING OF THIS PAGE WAS WRONG/);
    }
  });

  it('the two collection-count objections are honoured, not overridden', () => {
    /*
     * The sharp one. Both records said the only candidates were mutable counts, and both were right
     * that a count is a bad anchor. Resolving them BY anchoring on a count would satisfy the
     * ratchet and reintroduce the very defect they identified.
     */
    for (const id of ['se-polismuseet-samlingar', 'fi-poliisimuseo-in-brief']) {
      const anchors = getSource(id)!.evidenceScope?.anchors ?? [];
      expect(anchors.length, `${id} names nothing`).toBeGreaterThan(0);
      for (const anchor of anchors) {
        /*
         * A COUNT, not any number. A founding year is stable and is exactly the kind of thing these
         * pages offer beside their counts — "established in 2004" is a good anchor, "10 000 föremål"
         * is not. The first draft of this guard forbade both, which would have pushed the
         * resolution towards a worse anchor to satisfy a test.
         */
        const looksLikeCount =
          /\b\d{1,3}[  .,]\d{3}\b/.test(anchor) ||
          /\b\d+\s*(?:\+|plus)?\s*(?:föremål|fotografier|objects?|photographs?|items?|artefacts?)\b/i.test(
            anchor,
          ) ||
          /\b\d+\s*(?:%|per\s?cent|procent|prosenttia)\b/i.test(anchor);
        expect(
          looksLikeCount,
          `${id} anchors on a mutable count, which is the defect its residual identified: "${anchor}"`,
        ).toBe(false);
      }
      expect(
        getSource(id)!.note ?? '',
        `${id} no longer explains why the count was refused as an anchor`,
      ).toMatch(/mutable collection counts/);
    }
  });

  it('the access-failure entry says its blocker had a date on it', () => {
    /*
     * ca-opp-who-we-are is the one entry that was never about the page's content. Recording it as
     * "the host does not answer" would have made it permanent; it was a fact about one programme.
     */
    const note = getSource('ca-opp-who-we-are')!.note ?? '';
    expect(note, 'the record no longer says the host now answers').toMatch(
      /THE HOST NOW ANSWERS/,
    );
    expect(note, 'the record no longer distinguishes a dated fact from a property').toMatch(
      /an access fact with a date on it rather than a property of the publisher/,
    );
  });

  it('none of the thirteen was resolved by moving to a different address', () => {
    /*
     * Wave 127 accepted one route change through an eight-condition gate. This wave needed none,
     * and that is part of the finding: the pages were always serving the claim. A quiet re-pointing
     * would make "the blocker was not true" unprovable.
     */
    const hosts: Record<string, RegExp> = {
      'us-chp-about': /chp\.ca\.gov/,
      'au-victoria-police-museum': /police\.vic\.gov\.au/,
      'ca-rcmp-heritage-centre-national-museum': /canada\.ca/,
      'es-museo-guardia-civil': /guardiacivil\.es/,
      'se-polismuseet-samlingar': /polismuseet\.se/,
      'fi-poliisimuseo-in-brief': /poliisimuseo\.fi/,
      'uk-ni-policing-board-psni-recruitment': /nipolicingboard\.org\.uk/,
      'us-ny-state-police': /troopers\.ny\.gov/,
      'us-secret-service-about': /secretservice\.gov/,
      'us-postal-inspection-about': /uspis\.gov/,
      'us-park-police-about': /nps\.gov/,
      'lu-police-about': /police\.public\.lu/,
      'ca-opp-who-we-are': /opp\.ca/,
    };
    for (const [id, host] of Object.entries(hosts)) {
      expect(getSource(id)!.url, `${id} was re-pointed rather than re-read`).toMatch(host);
    }
  });
});

describe('Wave 128 — the nine that remain remain honest', () => {
  it('none quietly acquired a scope', () => {
    for (const id of STILL_RESIDUAL) {
      expect(
        getSource(id)?.evidenceScope,
        `${id} is still listed as a residual but now declares a scope`,
      ).toBeUndefined();
    }
  });

  it('every one is still monitored, so a residual is watched rather than abandoned', () => {
    for (const id of STILL_RESIDUAL) {
      expect(
        (getSource(id) as { monitored?: boolean } | undefined)?.monitored,
        `${id} stopped being monitored instead of being resolved`,
      ).toBe(true);
    }
  });

  it('a refusal is recorded as a refusal, and nothing was done to get around it', () => {
    /*
     * Wave 128 recorded one refusal, Comité P's, and the monitor's own baseline showed it had been
     * served the page all along. By Wave 146 the Finnish college's host refused. Both facts carry a date: the Belgian record keeps its history,
     * and the Finnish record states its refusal.
     */
    const belgian = getSource('be-comite-p-home')!.note ?? '';
    expect(belgian, 'the Belgian refusal is no longer recorded as history').toMatch(/403/);
    expect(belgian, 'the Belgian re-read is not dated').toMatch(/2026-10-10/);
    const finnish = getSource('fi-polamk-site')!.note ?? '';
    expect(finnish, 'the Finnish refusal is not recorded').toMatch(/HTTP 403/);
    expect(finnish, 'the record no longer says nothing was attempted').toMatch(
      /nothing was attempted to get around the refusal/,
    );
  });

  it('the two resolved later each anchor on the text their record cites', () => {
    const belgian = getSource('be-comite-p-home')!;
    expect(belgian.evidenceScope?.anchors?.length).toBe(2);
    expect(belgian.note, 'the Belgian note does not quote what it anchors on').toContain(
      belgian.evidenceScope!.anchors![0],
    );
    const danish = getSource('dk-politiskolen')!;
    const anchors = danish.evidenceScope?.anchors ?? [];
    expect(anchors.length).toBe(2);
    for (const centre of ['Uddannelsescenter Vest', 'Uddannelsescenter \u00d8st']) {
      expect(danish.note, `the Danish note no longer names ${centre}`).toContain(centre);
      expect(
        anchors.some((a) => a.includes(centre)),
        `nothing anchors on ${centre}`,
      ).toBe(true);
    }
  });
});

describe('Wave 128 — the ratchet came down to the ledger again', () => {
  it('the ceiling is at or below the ledger’s open rows', () => {
    const ledger = readFileSync(LEDGER, 'utf8');
    const rows = [
      ...ledger.matchAll(/^\|\s*\d+\s*\|\s*`[a-z0-9-]+`.*\|\s*([A-Z-]+)\s*\|\s*$/gm),
    ];
    const open = rows.filter((m) => m[1] === 'RESIDUAL' || m[1] === 'RECLASSIFIED').length;
    expect(
      UNSCOPED_MONITORED_CEILING,
      'the ceiling was loosened rather than lowered to the ledger',
    ).toBeLessThanOrEqual(open);
  });

  it('the corpus is at the ceiling, so the ratchet still bites', () => {
    const unscoped = SOURCES.filter(
      (s) => (s as { monitored?: boolean }).monitored && !s.evidenceScope,
    ).length;
    expect(unscoped, 'the unscoped set grew past the ceiling').toBeLessThanOrEqual(
      UNSCOPED_MONITORED_CEILING,
    );
    expect(
      UNSCOPED_MONITORED_CEILING - unscoped,
      'the ceiling has drifted above the corpus and stopped measuring anything',
    ).toBeLessThanOrEqual(2);
  });
});

describe('Wave 128 — the record states the result and doubts its own remainder', () => {
  it('states the final tally for all twenty-nine', () => {
    const record = readFileSync(RECORD, 'utf8');
    expect(record, 'the final tally is gone').toMatch(
      /\*\*20 RESOLVED, 9 RESIDUAL, 0 PENDING\*\*/,
    );
    expect(record, 'the PENDING row is gone from the table').toMatch(
      /\|\s*PENDING\s*\|\s*\*\*0\*\*\s*\|/,
    );
  });

  it('says plainly that twelve blockers were not true', () => {
    const record = readFileSync(RECORD, 'utf8');
    expect(record, 'the main finding is gone').toMatch(
      /\*\*simply not true of the page today\*\*/,
    );
  });

  it('keeps the collection-count nuance rather than calling those two wrong', () => {
    const record = readFileSync(RECORD, 'utf8');
    expect(record, 'the nuance is gone').toMatch(/deserve more care than "wrong"/);
    expect(record, 'the right response is no longer stated').toMatch(
      /look for a better\s*\n?one, not to record that none exists/,
    );
  });

  it('records that a research harness, not a source, produced one residual', () => {
    const record = readFileSync(RECORD, 'utf8');
    expect(record, 'the harness finding is gone').toMatch(
      /\*\*The harness\s*\n?was wrong, not the source\.\*\*/,
    );
    expect(record, 'the implication for the list is no longer drawn').toMatch(
      /plausibly how at least one of these entries was written/,
    );
  });

  it('distrusts the nine it is leaving behind', () => {
    const record = readFileSync(RECORD, 'utf8');
    expect(record, 'the limits section is gone').toMatch(
      /## 5\. What this wave does not establish/,
    );
    expect(record, 'the record no longer doubts its own remainder').toMatch(
      /a reason to distrust the remaining list rather than to trust it/,
    );
    expect(record, 'the two explanations are no longer left undecided').toMatch(
      /cannot be told apart\s*\n?from here/,
    );
  });
});
