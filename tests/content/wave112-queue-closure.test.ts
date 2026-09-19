import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { SOURCES, getSource } from '@/content/sources';

/**
 * Wave 112 — the third queue closure, and the defect that closing it exposed.
 *
 * ---------------------------------------------------------------------------
 * THE TWO RESIDUALS, AND WHY NEITHER WAS A MONITORING PROBLEM
 * ---------------------------------------------------------------------------
 * Two entries had been carried across waves. Both turned out to be ADDRESS problems wearing
 * monitoring clothes, which is why re-observing them had never resolved anything.
 *
 *   - nz-phf-forensic cited esr.cri.nz. That address redirects to phfscience.nz, and the page
 *     explains itself: the organisation "was formerly named The Institute of Environmental Science
 *     and Research (ESR)". The record had recorded both names and declined to say which
 *     superseded which; the page settles it, and the record now cites the address it resolves to.
 *
 *   - hr-ravnateljstvo-policije cited policija.gov.hr/about-us/23. THAT PAGE NO LONGER EXISTS. It
 *     redirects to the site root, so every observation recorded since had been of the homepage
 *     while the record claimed a page about the directorate. The fingerprint was stable because
 *     the homepage is stable, and "unchanged" was true of a document nobody had cited.
 *
 * ---------------------------------------------------------------------------
 * THE DEFECT THAT FOUND: 141 SOURCES WHOSE SCOPE VERIFIES NOTHING
 * ---------------------------------------------------------------------------
 * The Croatian record declared no `evidenceScope` at all. Monitoring therefore used the default
 * document mode with an empty anchor list, produced the scope identity "document/1/", and reported
 * `scope-found` — the Wave 92 invariant's exact subject: a scope that verifies nothing must not
 * report success.
 *
 * There is already a guard for this. It checks sources that DECLARE a document scope with zero
 * anchors, and it reports no offenders, because nobody declares an empty scope — they omit the
 * scope entirely and get the same behaviour by default. The guard was reading the stated form of
 * a defect whose usual form is unstated, which is the same shape as the finding that 349 of 544
 * sources had no volatility while the freshness audit reported a clean queue.
 *
 * 141 of 243 monitored sources are in that position. Adding anchors to 141 records is a programme
 * of work, not a queue-closure task, and pretending otherwise would produce 141 guesses about what
 * each document must contain. So the response is the one this platform already uses for
 * `retrievalRoute: 'unrecorded'`: STATE THE NUMBER AND RATCHET IT. The count is written down, it
 * is allowed to fall, and it cannot rise.
 */

describe('Wave 112 — the two carried residuals are closed on their own terms', () => {
  it('the New Zealand record cites the address it actually resolves to', () => {
    const source = getSource('nz-phf-forensic')!;
    expect(source.url, 'the record still cites the address that redirects away').toBe(
      'https://www.phfscience.nz/expertise/forensic-science/',
    );
    expect(source.verifiedOn, 'the record was not re-verified when its address changed').toBe(
      '2026-09-19',
    );
  });

  it('the New Zealand record settles the name question from the page', () => {
    /*
     * It used to say both names appear and "neither is asserted here as superseding the other",
     * which was right while the page said nothing. The page now states the relationship, so
     * declining to record it would be declining to read.
     */
    const note = getSource('nz-phf-forensic')!.note!;
    expect(note, 'the record no longer carries the page’s own statement of the rename').toMatch(
      /FORMERLY NAMED The Institute of Environmental Science and Research/,
    );
    expect(
      note,
      'the record no longer says the anchors were re-read on the new address',
    ).toMatch(/Both declared anchors were re-read on the new address and hold/);
  });

  it('the Croatian record cites a page that exists', () => {
    const source = getSource('hr-ravnateljstvo-policije')!;
    expect(source.url, 'the record still cites the withdrawn page').toBe(
      'https://policija.gov.hr/',
    );
    expect(
      source.note!,
      'the record no longer states that the cited page was withdrawn',
    ).toMatch(/NO LONGER EXISTS: it redirects to the site root/);
  });

  it('the Croatian record now names something that must be present', () => {
    /*
     * The fix for the defect this closure found, on the record that found it.
     */
    const scope = getSource('hr-ravnateljstvo-policije')!.evidenceScope;
    expect(scope, 'the Croatian record declares no evidence scope').toBeDefined();
    expect(
      (scope!.anchors ?? []).length,
      'the Croatian record declares a scope that names nothing',
    ).toBeGreaterThan(0);
    expect(scope!.anchors, 'the anchors no longer name the directorate').toContain(
      'Ravnateljstvo policije',
    );
  });

  it('keeps the Croatian health flag, and says why clearing it was refused', () => {
    /*
     * THIS WAVE CLEARED THE FLAG AND PUT IT BACK. What the flag literally records — content
     * changed, a person should look — was satisfied, so clearing it looked like tidy bookkeeping.
     * Wave 104 had set it for a second, stated purpose: the structural facts this record once
     * carried are still unsourced, and the freshness queue is the only machine-visible place that
     * says so. Clearing it would have emptied the queue and made the backlog invisible.
     *
     * An empty queue is not the goal. A queue whose every entry is there for a stated reason is.
     */
    const source = getSource('hr-ravnateljstvo-policije') as { health?: string; note?: string };
    expect(source.health, 'the health flag was cleared and the backlog went invisible').toBe(
      'content-changed',
    );
    expect(source.note!, 'the record no longer says the entry is held deliberately').toMatch(
      /CARRIED BY DESIGN rather than by neglect/,
    );
  });

  it('the Croatian record keeps the research it has not done separate from the queue', () => {
    /*
     * WAVE 119 DID THE RESEARCH THIS GUARD WAS WAITING FOR. The structural facts are now sourced
     * from the Zakon o policiji, reached through the gazette's own browse-by-issue route — which
     * is the route this record had recorded as the one a later wave would use.
     *
     * What survives is the shape of the requirement, not its content: the record must still say
     * what remains outstanding, and it must still keep that separate from a monitoring finding.
     * The outstanding thing is now narrower — the text read is the Act AS ENACTED, and whether
     * those articles are still in that form was not established. A guard that demanded the OLD
     * reason would now demand the record be wrong.
     */
    const note = getSource('hr-ravnateljstvo-policije')!.note!;
    expect(note, 'the re-sourcing from primary law is no longer recorded').toMatch(
      /THE STRUCTURAL FACTS HAVE NOW BEEN RE-SOURCED FROM PRIMARY LAW/,
    );
    expect(note, 'the record no longer says what remains outstanding').toMatch(
      /Act AS ENACTED in 2011/,
    );
    expect(
      note,
      'the record no longer distinguishes the narrowed reason from the old one',
    ).toMatch(/narrower reason than the one this flag was set for/);
  });
});

describe('Wave 112 — the scope gap is stated, and Wave 114 took over measuring it', () => {
  /*
   * SUPERSEDED DELIBERATELY. This block used to own the live ceiling on monitored sources without
   * an evidence scope. Wave 114 began the migration that closes the gap, and a ratchet is only
   * meaningful while exactly one constant is the number: two competing "current" ceilings means one
   * gets lowered, the other keeps passing, and nobody can say which is true.
   *
   * So the live ceiling moved to tests/content/wave114-evidence-scope-model.test.ts, and what
   * survives here is the half that belongs to Wave 112 — the finding itself, stated as history. 141
   * was the count when the defect was found; it is not a bound on anything now.
   */
  it('keeps 141 as the finding it was, without asserting it against live data', () => {
    const self = readFileSync('tests/content/wave112-queue-closure.test.ts', 'utf8');
    const header = self.slice(0, self.indexOf('*/'));
    expect(header, 'the reason the existing guard missed this is no longer recorded').toMatch(
      /they omit the[\s*]+scope entirely and get the[\s*]+same behaviour by default/,
    );
    expect(header, 'the reason for not inventing anchors is no longer recorded').toMatch(
      /would produce 141 guesses about what[\s*]+each document must contain/,
    );
    expect(header, 'the ratchet is no longer described as a ratchet').toMatch(
      /STATE THE NUMBER AND RATCHET IT/,
    );
  });

  it('no monitored source declares a scope that names nothing', () => {
    /*
     * The stated form of the defect, which stays here because it is a zero rather than a ceiling:
     * declaring a scope and leaving it empty is a choice somebody made, and it is refused outright.
     */
    const declared = SOURCES.filter(
      (s) =>
        (s as { monitored?: boolean }).monitored &&
        s.evidenceScope &&
        (s.evidenceScope.anchors?.length ?? 0) === 0,
    );
    expect(
      declared.map((s) => s.id),
      'a monitored source declares a scope with no anchors, which verifies nothing',
    ).toEqual([]);
  });
});

describe('Wave 112 — closing the queue did not quietly relax anything', () => {
  it('every source this wave touched was read, not probed', () => {
    for (const id of ['nz-phf-forensic', 'hr-ravnateljstvo-policije']) {
      const source = getSource(id)!;
      expect(source.verificationMethod, `${id} was downgraded to a probe`).toBe(
        'content-confirmed',
      );
      expect(source.retrievalRoute, `${id} does not record how it was retrieved`).toBe(
        'automated',
      );
    }
  });

  it('the Croatian record still claims only what its page states', () => {
    /*
     * The narrowing an earlier wave performed, carried forward. The structural facts are the ones
     * that vanished, and nothing in this closure may have restored them by implication.
     */
    const note = getSource('hr-ravnateljstvo-policije')!.note!;
    expect(note, 'the narrowing is gone').toMatch(
      /The record now supports only the official name/,
    );
    const claimsStructure =
      /the Directorate sits within the Ministarstvo unutarnjih poslova, is headed by a Director General, and operates through regional police administrations \(policijske uprave\)\./.test(
        note.replace(/this record previously supported that [\s\S]*?policijske uprave\)\./, ''),
      );
    expect(claimsStructure, 'the record restored the structural facts it had withdrawn').toBe(
      false,
    );
  });
});
