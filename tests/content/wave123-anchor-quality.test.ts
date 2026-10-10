import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { SOURCES, getSource } from '@/content/sources';
import { scopeIdentity } from '@/monitoring/surface';

/**
 * Wave 134 moved the nineteen legislation.gov.uk sections to the provision model, which reads a
 * section's extent from the publisher's data and checks it against the extent the scope declares.
 * Ten of the anchors this audit ruled on were extent markers printed on the HTML page; for those
 * sections the declared extent now carries the same promise, checked against data rather than a
 * label. These guards accept either form and say which they found.
 */
function declaresExtent(id: string, marker: string): boolean {
  const scope = getSource(id)?.evidenceScope;
  return (
    scope?.mode === 'provision' && scope.extent === (marker === 'U.K.' ? 'E+W+S+N.I.' : marker)
  );
}

/**
 * Wave 123 — what a single-word anchor has to be worth.
 *
 * ---------------------------------------------------------------------------
 * WHAT WAS AUDITED
 * ---------------------------------------------------------------------------
 * Thirty single-word evidence anchors across twenty-two sources, each re-read from its cited
 * address through this repository's own normalizer and judged individually. Twenty-six hold. Four
 * did not, for two different reasons, and both reasons are worth keeping in a guard because both
 * will recur.
 *
 * REASON ONE — the anchor was the page's own heading. `Prisons` on a department topic page,
 * `Jurisdictions` on a page whose URL path is /jurisdictions/. A heading survives exactly the
 * failure an anchor exists to detect: the content beneath it being replaced.
 *
 * REASON TWO — the anchor could not say which occurrence it meant. `N.I.` appears three times on
 * each of two legislation pages, and two of those three are inside the amendment-tracking
 * apparatus — "modified by 2003 c. 6 s. 30(11) (as added) by S.I. 2007/912 (N.I.) Sch. 4 para. 4".
 * The author meant the section's territorial extent. The anchor cannot distinguish that from a
 * footnote citing a Northern Ireland instrument, so it would keep passing after the extent had
 * gone.
 *
 * ---------------------------------------------------------------------------
 * WHAT IS NOT ASSERTED HERE
 * ---------------------------------------------------------------------------
 * That single-word anchors are bad. Twenty-six of thirty are correct, and five of those sit in
 * what is structurally a navigation list — which is right, because the record they belong to
 * cites that page FOR the list of names and for nothing else. A guard banning short anchors would
 * have deleted good evidence to satisfy a shape.
 *
 * So the ratchet below counts, and the named cases are held individually. Nothing here forbids a
 * word for being short.
 */

const RECORD = 'docs/research/wave-123-anchor-audit.md';

const singleWordAnchors = () =>
  SOURCES.flatMap((s) =>
    (s.evidenceScope?.anchors ?? [])
      .filter((a) => !/\s/.test(a.trim()))
      .map((a) => ({ id: s.id, anchor: a })),
  );

describe('Wave 123 — the audit result holds in the corpus', () => {
  it('the single-word anchor count came down and does not drift back up', () => {
    /*
     * A ceiling at the audited number. It is not a target: driving it lower by deleting anchors
     * would leave records asserting less, which is the opposite of what the audit was for.
     */
    const found = singleWordAnchors();
    expect(
      found.length,
      `single-word anchors grew past what Wave 123 audited: ${found
        .map((f) => `${f.id}/${f.anchor}`)
        .slice(0, 6)
        .join(', ')}`,
    ).toBeLessThanOrEqual(26);
  });

  it('no record lost an anchor to the audit', () => {
    /*
     * The other direction. Every one of the four was REPLACED, never removed — a record with one
     * anchor where it had two asserts less about the page it cites.
     */
    for (const id of [
      'ni-prisons-doj',
      'ew-judiciary-jurisdictions',
      'ni-police-act-1998-s51',
      'ni-police-act-1998-s55',
    ]) {
      const anchors = getSource(id)?.evidenceScope?.anchors ?? [];
      expect(
        anchors.length,
        `${id} came out of the audit with fewer anchors`,
      ).toBeGreaterThanOrEqual(2);
    }
  });

  it('the four replaced anchors are gone and their replacements are in place', () => {
    const replaced: [string, string, string][] = [
      ['ni-prisons-doj', 'Prisons', 'Northern Ireland Prison and Young Offenders Rules 1995'],
      [
        'ew-judiciary-jurisdictions',
        'Jurisdictions',
        'Coroners investigate certain deaths which are deemed to be unnatural',
      ],
      ['ni-police-act-1998-s51', 'N.I.', 'The Police Ombudsman for Northern Ireland. N.I.'],
      [
        'ni-police-act-1998-s55',
        'N.I.',
        'Consideration of other matters by the Ombudsman. N.I.',
      ],
    ];
    for (const [id, gone, arrived] of replaced) {
      const anchors = getSource(id)?.evidenceScope?.anchors ?? [];
      expect(anchors, `${id} still declares the anchor the audit rejected`).not.toContain(gone);
      /* Superseded in Wave 134 by a declared extent, which is the stronger form of the same promise. */
      if (declaresExtent(id, 'N.I.')) continue;
      expect(anchors, `${id} no longer declares the anchor the audit chose`).toContain(arrived);
    }
  });

  it('the replacement for an ambiguous extent marker still carries the extent', () => {
    /*
     * The replacement had to do MORE than the anchor it replaced, not merely be longer. `N.I.`
     * asserted a territorial extent ambiguously; "The Police Ombudsman for Northern Ireland. N.I."
     * asserts the same extent AND the section it belongs to, in one occurrence.
     */
    for (const id of ['ni-police-act-1998-s51', 'ni-police-act-1998-s55']) {
      const anchors = getSource(id)?.evidenceScope?.anchors ?? [];
      expect(
        anchors.some((a) => a.endsWith('N.I.') && a.length > 20) || declaresExtent(id, 'N.I.'),
        `${id} no longer asserts its territorial extent at all`,
      ).toBe(true);
    }
  });

  it('a heading-only anchor does not come back on the two records it was removed from', () => {
    /*
     * Named individually rather than as a pattern, because "is this word the page's heading" is
     * not decidable from the corpus — it took a re-read. What IS decidable is that these two
     * specific strings were judged and rejected.
     */
    expect(
      getSource('ni-prisons-doj')?.evidenceScope?.anchors,
      'the department topic-page heading is an anchor again',
    ).not.toContain('Prisons');
    expect(
      getSource('ew-judiciary-jurisdictions')?.evidenceScope?.anchors,
      'the page heading that duplicates the URL path is an anchor again',
    ).not.toContain('Jurisdictions');
  });

  it('the anchors the audit kept are still there, all twenty-six of them', () => {
    /*
     * The half that stops the ratchet being satisfied by deletion. These were re-read and found to
     * be doing work; losing one silently would be a regression the count alone cannot see.
     */
    const kept: [string, string][] = [
      ['at-bmi', 'Sicherheitsbehörde'],
      ['at-bmi', 'Bundespolizei'],
      ['at-bmi', 'Staatsgrenzen'],
      ['at-bmi-bundespolizei', 'Bundespolizei'],
      ['at-bmi-bundespolizei', 'Innenministeriums'],
      ['at-bmi-bundeskriminalamt', 'Bundeskriminalamt'],
      ['at-bmi-bundeskriminalamt', 'Landeskriminalämter'],
      ['at-bmi-dsn', 'Inlandsnachrichtendienst'],
      ['no-politiet-organisasjonen', 'Politidirektoratet'],
      ['no-politiet-organisasjonen', 'Kripos'],
      ['no-politiet-organisasjonen', 'Økokrim'],
      ['no-politiet-organisasjonen', 'Utrykningspolitiet'],
      ['no-politiet-organisasjonen', 'Politihøgskolen'],
      ['ni-courts-tribunals', 'NICTS'],
      ['de-bpolg-1-2-6', 'Grenzschutz'],
      ['de-bpolzollv-1', 'Zollverwaltung'],
      ['ew-police-act-1996-s1', 'E+W'],
      ['ew-pcc-act-2011-s1', 'E+W'],
      ['ew-posa-1985-s3', 'E+W'],
      ['ew-pace-1984-s24', 'E+W'],
      ['ew-cra-2005-s3', 'U.K.'],
      ['uk-rtsa-2003-s31', 'E+W+S'],
      ['uk-energy-act-2004-s56', 'E+W+S'],
      ['uk-cca-2013-s1', 'U.K.'],
      ['uk-cca-2013-s5', 'U.K.'],
      ['uk-cca-2013-s10', 'U.K.'],
    ];
    expect(kept.length, 'the kept list no longer matches the audited result').toBe(26);
    let superseded = 0;
    for (const [id, anchor] of kept) {
      if (declaresExtent(id, anchor)) {
        /* An extent marker now carried as a declared, data-checked extent (Wave 134). */
        superseded += 1;
        continue;
      }
      expect(
        getSource(id)?.evidenceScope?.anchors,
        `${id} has lost the audited anchor "${anchor}"`,
      ).toContain(anchor);
    }
    expect(
      superseded,
      'the ten legislation extent markers are not all carried as extents',
    ).toBe(10);
    expect(
      singleWordAnchors().length,
      'the corpus carries single-word anchors the audit never saw',
    ).toBe(kept.length - superseded);
  });

  it('the scopes it changed were re-accepted, so runtime saw what the data declares', () => {
    /*
     * Changing an anchor changes scope identity, and an observation made under a different scope
     * is not comparable with the stored one. Leaving that unaccepted would leave four sources
     * whose declared scope runtime had never observed.
     */
    const baseline = JSON.parse(readFileSync('data/monitoring/baseline.json', 'utf8'))
      .entries as Record<string, { scopeIdentity?: string }>;
    for (const id of [
      'ni-prisons-doj',
      'ew-judiciary-jurisdictions',
      'ni-police-act-1998-s51',
      'ni-police-act-1998-s55',
    ]) {
      /* Read from the scope itself: two of these moved to the provision model in Wave 134. */
      expect(
        baseline[id]?.scopeIdentity,
        `${id} declares a scope the accepted baseline has never seen`,
      ).toBe(scopeIdentity(getSource(id)?.evidenceScope));
    }
  });
});

describe('Wave 123 — the record keeps what a later reader would need', () => {
  it('states the method, including the substring behaviour that drove it', () => {
    const record = readFileSync(RECORD, 'utf8');
    expect(record, 'the substring hazard is no longer explained').toMatch(
      /`Grenzschutz` is satisfied by `Bundesgrenzschutz`/,
    );
    expect(record, 'the whole-word measurement is no longer described').toMatch(
      /bounded by non-word characters on both sides/,
    );
    expect(record, 'the normalizer used is no longer named').toMatch(/`normalizeScoped`/);
  });

  it('gives every verdict, including the ones that found nothing wrong', () => {
    const record = readFileSync(RECORD, 'utf8');
    expect(record, 'the verdict table is gone').toMatch(
      /\|\s*VALID AS-IS\s*\|\s*\*\*26\*\*\s*\|/,
    );
    expect(record, 'the replace count is gone').toMatch(/\|\s*REPLACE\s*\|\s*\*\*4\*\*\s*\|/);
    for (const verdict of ['ADD COMPANION', 'REMOVE AFTER CORRECTION', 'CANNOT RE-READ']) {
      expect(record, `${verdict} is no longer accounted for`).toMatch(
        new RegExp(`\\|\\s*${verdict}\\s*\\|\\s*0\\s*\\|`),
      );
    }
    expect(record, 'the unreachable count is no longer stated').toMatch(
      /\*\*CANNOT RE-READ: none\.\*\*/,
    );
  });

  it('records why the navigation-list anchors are correct rather than excusing them', () => {
    const record = readFileSync(RECORD, 'utf8');
    expect(record, 'the reason the Norwegian anchors stand is gone').toMatch(
      /the cited claim IS the list of unit names/,
    );
    expect(record, 'the general rule they are an exception to is no longer stated').toMatch(
      /An\s*\n?anchor on a list is a defect when the claim is a statement/,
    );
  });

  it('records the ambiguity that condemned the two extent markers, with the text', () => {
    const record = readFileSync(RECORD, 'utf8');
    expect(record, 'the amendment footnote is no longer quoted').toMatch(
      /S\.I\. 2007\/912 \(N\.I\.\)\*\* Sch\. 4 para\. 4/,
    );
    expect(record, 'the reason the anchor cannot be trusted is gone').toMatch(
      /cannot distinguish "this section extends to Northern Ireland" from/,
    );
  });

  it('records the two fingerprint changes it found, and that the claims were re-read', () => {
    /*
     * The honest half. Re-accepting a scope also accepted a content change on two sources, and a
     * record that did not say so would be reporting a verification that never happened.
     */
    const record = readFileSync(RECORD, 'utf8');
    expect(record, 'the fingerprint changes are no longer recorded').toMatch(
      /a1ccc376…` → `9795b2f4…/,
    );
    expect(record, 'the discipline applied to them is no longer stated').toMatch(
      /An observation is not a\s*\n?verification/,
    );
    expect(record, 'the re-read result is gone').toMatch(/is still present verbatim/);
  });

  it('records the scope-level finding it deliberately did not act on', () => {
    const record = readFileSync(RECORD, 'utf8');
    expect(record, 'the review-noise finding is gone').toMatch(
      /Changes and effects yet to be applied/,
    );
    expect(record, 'the reason it was not fixed here is gone').toMatch(
      /narrowing a scope is a different decision from auditing an anchor/,
    );
  });

  it('states what the audit does not establish', () => {
    const record = readFileSync(RECORD, 'utf8');
    expect(record, 'the limits section is gone').toMatch(
      /## 6\. What this audit does not establish/,
    );
    expect(record, 'the best-available limit is no longer admitted').toMatch(
      /not whether a better string exists/,
    );
  });
});
