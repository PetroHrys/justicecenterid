import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { getSource, SOURCES } from '@/content/sources';

/**
 * Wave 88 — the review queue, closed for the first time.
 *
 * ---------------------------------------------------------------------------
 * WHAT HAD NEVER HAPPENED
 * ---------------------------------------------------------------------------
 * The runner prints one instruction beside every changed source: read the page against the source
 * note, accept if the cited facts still hold, and treat the rest as editorial work. Nobody had ever
 * followed it. A wave earlier established the consequence — the churn clock runs on ACCEPTANCE, so
 * a year of observation with nobody reading leaves the history exactly as empty as it starts.
 *
 * Ten changed. Eight re-read and accepted. Two refused, for two different reasons, and the refusals
 * are the part worth guarding.
 */

const RECORD = 'docs/research/wave-88-first-queue-closure.md';
/*
 * Whitespace-collapsed. The formatter reflows this document on every write, so a guard matching a
 * phrase that happens to straddle a line break fails for a reason that has nothing to do with the
 * phrase being there. Match the prose, not the wrapping.
 */
const doc = () => readFileSync(RECORD, 'utf8').replace(/\s+/g, ' ');

describe('Wave 88 — the two that were not accepted', () => {
  it('Croatia is narrowed to what the page still states', () => {
    /*
     * Three of its four cited facts survive only as navigation — a ministry link, a menu entry, and
     * a link to what turns out to be a biography of the current office-holder. The same failure as
     * the citation once found resting on a dropdown menu, and narrowed the same way.
     */
    const source = getSource('hr-ravnateljstvo-policije');
    expect(source, 'the Croatian record is gone').toBeDefined();
    expect(source!.health, 'the degraded page is recorded as healthy again').toBe(
      'content-changed',
    );
    expect(source!.note, 'the record no longer says what it was narrowed from').toMatch(
      /RE-READ AND NARROWED/,
    );
    expect(source!.note, 'the reason for narrowing is gone').toMatch(
      /no longer stated as text|only as navigation/i,
    );
  });

  it('Croatia no longer claims the three facts it cannot support', () => {
    /*
     * The narrowing has to be real, not merely announced. If the note still asserted the ministry
     * placement, the Director General and the regional administrations as supported facts, the
     * health flag would be decoration.
     */
    const note = getSource('hr-ravnateljstvo-policije')!.note ?? '';
    const supportsClause = note.slice(note.indexOf('The record now supports'));
    expect(supportsClause.length, 'the narrowed support statement is gone').toBeGreaterThan(40);
    expect(
      /The record now supports only the official name/.test(supportsClause),
      'the record no longer limits itself to the name and the directorate’s existence',
    ).toBe(true);
  });

  it('Kenya was not accepted, because nobody could read it', () => {
    /*
     * The host serves the monitor and answers 403 to a read. That is a statement about access, not
     * about the document, and an acceptance would have asserted that a fact still holds when nobody
     * checked. The absence of an acceptance is the finding.
     */
    const baseline = JSON.parse(readFileSync('data/monitoring/baseline.json', 'utf8')) as {
      entries: Record<string, { acceptedOn?: string }>;
    };
    const entry = baseline.entries['ke-nps-act-cap84-iau'];
    expect(entry, 'the Kenyan baseline entry vanished').toBeDefined();
    expect(
      entry!.acceptedOn,
      'the Kenyan change was accepted although the document could not be read',
    ).not.toBe('2026-09-18');
  });

  it('the record explains both refusals', () => {
    const text = doc();
    expect(text, 'the Croatian narrowing is no longer recorded').toMatch(
      /the statement became a menu/i,
    );
    /*
     * Both halves, because they carry different things and a mutation proof removed one while the
     * other still matched. That the host DISCRIMINATES between clients is the finding; that it
     * answered 403 is merely what it did. An alternation let the framing be deleted silently.
     */
    expect(
      text,
      'the finding that the host serves one client and refuses another is gone',
    ).toMatch(/serves the monitor and refuses me/i);
    expect(text, 'what the host actually did is gone').toMatch(/HTTP 403/);
    expect(text, 'the rule that an unread page is not accepted is gone').toMatch(
      /nothing is accepted|was not accepted/i,
    );
  });
});

describe('Wave 88 — the eight that were read and accepted', () => {
  it('each names the specific fact that had to still hold', () => {
    /*
     * The table in the record is the evidence that a reading happened. A list of ids would prove
     * nothing; the cited sentence is what somebody had to go and look for.
     */
    const text = doc();
    for (const [id, fact] of [
      ['dk-politi', /12 geographical police districts/],
      ['sg-spf', /uniformed organisation under the purview of the Ministry of Home Affairs/],
      ['it-poliziadistato-organizzazione', /un prefetto con le funzioni di Capo della Polizia/],
      ['ch-institut-suisse-police-organisation', /Conseil de fondation/],
      ['de-berlin-polizei-studium', /Das Studium dauert 3 Jahre/],
      ['de-berlin-polizei-ausbildung', /dauert 2 ½ Jahre/],
      ['id-bnn-profil', /bertanggung jawab langsung kepada Presiden/],
      ['es-ertzaintza-home', /Segurtasun Saila/],
    ] as const) {
      expect(text, `${id} is no longer listed among the sources re-read`).toContain(id);
      expect(text, `${id} no longer names the fact that had to hold`).toMatch(fact);
    }
  });

  it('all eight still exist and are still monitored', () => {
    for (const id of [
      'dk-politi',
      'sg-spf',
      'it-poliziadistato-organizzazione',
      'ch-institut-suisse-police-organisation',
      'de-berlin-polizei-studium',
      'de-berlin-polizei-ausbildung',
      'id-bnn-profil',
      'es-ertzaintza-home',
    ]) {
      const source = getSource(id);
      expect(source, `${id} is gone`).toBeDefined();
      expect(source!.monitored, `${id} was quietly dropped from monitoring`).toBe(true);
    }
  });

  it('records that a diff is a prompt to read rather than a finding', () => {
    /*
     * The general lesson, and the one that keeps the queue usable. Every one of the eight had
     * changed somewhere else on the page while the cited sentence stood. A programme that treated
     * a diff as a finding would have raised eight false alarms out of ten.
     */
    expect(doc(), 'the meaning of a diff is no longer stated').toMatch(
      /a fingerprint diff is a prompt to read rather than a finding/i,
    );
  });

  it('no source was accepted while carrying a degraded health', () => {
    /*
     * The pairing that must hold: a page recorded as changed in substance cannot also be recorded
     * as freshly agreeing with its note.
     */
    for (const source of SOURCES) {
      if (source.health && source.health !== 'healthy') {
        expect(
          source.verifiedOn,
          `${source.id} is recorded as degraded and re-verified on the same day`,
        ).not.toBe('2026-09-18');
      }
    }
  });
});
