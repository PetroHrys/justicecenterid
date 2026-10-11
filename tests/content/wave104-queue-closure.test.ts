import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { SOURCES, getSource } from '@/content/sources';

/**
 * Wave 104 — the second review-queue closure, guarded.
 *
 * ---------------------------------------------------------------------------
 * WHAT "CLOSED" MEANS HERE
 * ---------------------------------------------------------------------------
 * Not empty. Every entry in scope received a defensible decision, and two entries remain because
 * the honest decision for each was to leave it there.
 *
 * ---------------------------------------------------------------------------
 * THE FALSE FINDING THIS WAVE ALMOST RECORDED
 * ---------------------------------------------------------------------------
 * The first pass reported the Italian organisation page as having lost three of four cited
 * quotations, and the Danish page as having lost the sentence it is cited for. Both were artefacts
 * of my own string handling — typographic apostrophes on one, an exact-substring miss on the other.
 * The Danish page still says, word for word, that "The 15th police district is the Special Crime
 * Unit, which is a nationwide investigative unit established in 2022".
 *
 * Had the first pass been trusted, two records and a published Danish claim would have been
 * narrowed on the strength of a bug. That is what "a fingerprint difference is a prompt to read,
 * not a finding" is protecting against, and it applies to a failed substring match too.
 */

const LEDGER = 'docs/research/wave-104-second-queue-closure.md';
const doc = () => readFileSync(LEDGER, 'utf8').replace(/\s+/g, ' ');
const raw = () => readFileSync(LEDGER, 'utf8');

/**
 * The ledger read by SECTION, not as one string.
 *
 * `toContain('dk-politi')` passed against the whole document while the acceptance table row was
 * renamed, because the id also appears in the paragraph about the false finding. A ledger check
 * that any mention anywhere satisfies is not a ledger check.
 */
const section = (heading: RegExp) => {
  const text = raw();
  const start = text.search(heading);
  if (start < 0) return '';
  const rest = text.slice(start + 1);
  const next = rest.search(/\n#{2,3} /);
  return next < 0 ? rest : rest.slice(0, next);
};

/** The rows of the acceptance table — the place an acceptance has to be named. */
const acceptanceRows = () =>
  section(/### Accepted/)
    .split('\n')
    .filter((line) => line.trim().startsWith('| `'));

/** Accepted in this closure, each named in the ledger with the fact that was checked. */
const ACCEPTED = [
  'au-tasmania-police-about',
  'de-berlin-polizei-ausbildung',
  'de-berlin-polizei-studium',
  'dk-politi',
  'es-ertzaintza-home',
  'ew-cra-2005-s3',
  'ew-pace-1984-s24',
  'ew-pcc-act-2011-s1',
  'hr-ravnateljstvo-policije',
  'it-poliziadistato-organizzazione',
  'ke-nps-act-cap84-iau',
  'sc-pfra-2012-s1',
  'sc-pfra-2012-s6',
  'sg-police-career-roadmap',
  'sg-spf',
  'ua-cpc-4651-prosecutor',
  'ua-judiciary-act-1402',
  'ua-penal-code-1129',
  'ua-police-act-580',
  'ua-prosecution-act-1697',
  'ua-sbi-act-794',
  'uk-energy-act-2004-s56',
  'us-bjs-csllea-2018',
] as const;

describe('Wave 104 — every acceptance names the fact that was checked', () => {
  it('records all twenty-three, by id', () => {
    /*
     * The requirement the Wave 87 guard points at: an accepted change nobody can point to a reading
     * for is a blind acceptance, whatever the commit message says.
     */
    const rows = acceptanceRows().join('\n');
    expect(acceptanceRows().length, 'the acceptance table is gone').toBe(ACCEPTED.length);
    for (const id of ACCEPTED) {
      expect(rows, `${id} was accepted and is not a row in the acceptance table`).toContain(
        `\`${id}\``,
      );
    }
  });

  it('each accepted source was read on the day it was accepted', () => {
    /*
     * `verifiedOn` says a person read it and the cited fact holds. `accessedOn` says when the
     * document was fetched. A verification dated after the last fetch is a claim nobody could have
     * made, and was a real data error in the first pass of this wave.
     */
    for (const id of ACCEPTED) {
      const source = getSource(id)!;
      /*
       * WAVE 158 re-read two of these sources after their wording changed at the publisher
       * (de-berlin-polizei-studium, it-poliziadistato-organizzazione) and moved their verification
       * forward. The rule this guards is that a closure source was read no earlier than the closure;
       * a later, recorded re-read does not break it.
       */
      expect(
        (source.verifiedOn ?? '') >= '2026-09-19',
        `${id} was not verified in this closure`,
      ).toBe(true);
      expect(
        (source.accessedOn ?? '') >= (source.verifiedOn ?? ''),
        `${id} was verified after it was last accessed`,
      ).toBe(true);
    }
  });

  it('no source claims verification later than the day this programme ran', () => {
    /* Advanced to 2026-10-10 by Wave 132; see wave41-recruitment-freshness for the rule. */
    const future = SOURCES.filter((s) => (s.verifiedOn ?? '') > '2026-10-10').map((s) => s.id);
    expect(future, 'a source claims to have been verified in the future').toEqual([]);
  });
});

describe('Wave 104 — the refusals are recorded, not hidden', () => {
  it('records that a timeout was not accepted', () => {
    /*
     * Accepting a timeout is accepting nothing: the monitor did not obtain the document, so there
     * is no observation to make a reference. The document was read directly and its anchors hold,
     * which is why no editorial action follows — but the baseline did not move.
     */
    const refused = section(/### Refused/).replace(/\s+/g, ' ');
    expect(refused, 'the refusal section no longer names the source').toContain(
      'nz-phf-forensic',
    );
    expect(refused, 'the refusal section no longer says it was a timeout').toMatch(/timeout/i);
    expect(refused, 'the reason for refusing it is gone').toMatch(
      /accepting a timeout is accepting nothing/i,
    );
  });

  it('keeps the Croatian record in the queue rather than clearing it', () => {
    /*
     * The one that would have been easiest to make green. Its narrowed claim holds, so it could
     * have been accepted and its health cleared — and the structural facts it once carried would
     * still be unsourced, with nothing left in the queue to say so.
     */
    const source = getSource('hr-ravnateljstvo-policije')!;
    expect(
      source.health,
      'the Croatian record was cleared while its structural facts are still unsourced',
    ).toBe('content-changed');
    const retained = section(/### Retained in the queue/).replace(/\s+/g, ' ');
    expect(retained, 'the retention section no longer names the source').toContain(
      'hr-ravnateljstvo-policije',
    );
    expect(retained, 'the reason for retaining it is gone').toMatch(/still unsourced/i);
    expect(retained, 'the retention no longer says what clearing it would hide').toMatch(
      /look green while the editorial work remains undone/i,
    );
  });

  it('states the before and after counts rather than only the after', () => {
    /*
     * A closure that reports only its end state is unfalsifiable. The snapshot before is what makes
     * the work checkable.
     */
    const text = doc();
    expect(text, 'the before snapshot is gone').toMatch(/broken 0 · changed 23 · blocked 1/);
    expect(text, 'the after counts are gone').toMatch(
      /unique entries[^|]*\|[^|]*24[^|]*\|[^|]*2/,
    );
  });

  it('records the false finding it nearly published', () => {
    /*
     * The most valuable paragraph in the ledger. A later reader who sees two records narrowed on a
     * monitoring signal should know this wave came within one step of narrowing two on a bug.
     */
    const finding = section(/### A false finding/).replace(/\s+/g, ' ');
    expect(finding.length, 'the false-finding section is gone').toBeGreaterThan(200);
    expect(finding, 'the cause is no longer named as mine').toMatch(
      /artefacts of my own extraction/i,
    );
    expect(finding, 'the consequence that was avoided is no longer stated').toMatch(
      /on the strength of my own string handling/i,
    );
  });
});

describe('Wave 104 — accepting and verifying stay separate', () => {
  it('the ledger distinguishes the two actions', () => {
    expect(doc(), 'the distinction between accepting and verifying is gone').toMatch(
      /Accepting a baseline says[\s\S]{0,140}verifying says/i,
    );
  });

  it('no accepted source lost its evidence scope in the process', () => {
    /*
     * A cheap way to make a stubborn source stop reporting differences is to widen or delete its
     * scope. Nothing in this closure did that, and nothing later should be able to without the
     * Wave 92 anchor invariant catching it.
     */
    for (const id of ACCEPTED) {
      const scope = getSource(id)!.evidenceScope;
      if (!scope) continue;
      expect(
        scope.anchors?.length ?? 0,
        `${id} narrows its scope and now names nothing that must be in it`,
      ).toBeGreaterThan(0);
    }
  });
});
