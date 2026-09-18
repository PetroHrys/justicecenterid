import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { SOURCES } from '@/content/sources';
import {
  CLASSIFIED_SOURCES,
  FRESHNESS_QUEUE_INPUT,
  FRESHNESS_WINDOW_DAYS,
  REVIEW_TIERS,
  UNCLASSIFIED_SOURCES,
  reviewPriority,
  reviewQueue,
} from '@/content/freshness';
import { SOURCE_VOLATILITIES } from '@/content/types';
import type { SourceRecord } from '@/content/types';

/**
 * Wave 79 — the freshness programme was reporting clean over a third of the corpus.
 *
 * ---------------------------------------------------------------------------
 * THE DEFECT, WHICH WAS ONE LINE AND INVISIBLE
 * ---------------------------------------------------------------------------
 * `npm run audit:freshness` printed a queue, ended with `scheduled: 195`, and said "This is a
 * queue, not a failure." Nothing was overdue. The corpus had 544 sources, and 349 of them were not
 * in that queue at all.
 *
 * `reviewQueue()` defaulted its input to `CLASSIFIED_SOURCES` — `SOURCES.filter(s => s.volatility)`.
 * A source with no volatility has no window, so it has no schedule, so nobody is ever told to read
 * it again; and because the queue removed it before assessing it, the report could not mention it.
 * The denominator of the coverage report was the set of sources already dealt with.
 *
 * The `unclassified` tier had existed since the programme's first day, documented, with its rule
 * written out. It was unreachable: every path to it ran through a filter that removed its inputs.
 * That is worse than a stale source, because a stale source is visible.
 *
 * ---------------------------------------------------------------------------
 * WHAT THESE GUARDS HOLD
 * ---------------------------------------------------------------------------
 * The count at zero, the queue's denominator, and the `fixed` rule — including the part of it that
 * is easiest to get wrong later, that a permanent document is not a permanent URL.
 *
 * As with every other test in this file's neighbourhood: no assertion here depends on the clock.
 * Frozen as-of dates throughout, so an unchanged commit gives the same answer in 2026 and in 2036.
 */

const AS_OF = '2026-09-18';

const fakeSource = (over: Partial<SourceRecord>): SourceRecord =>
  ({
    id: 'test-source',
    type: 'government',
    title: 'Test',
    publisher: 'Test',
    url: 'https://example.gov/test',
    verifiedOn: '2026-09-18',
    verificationMethod: 'content-confirmed',
    jurisdiction: 'XX',
    ...over,
  }) as SourceRecord;

describe('Wave 79 — every source is scheduled, or the audit says so', () => {
  it('no source carries an empty volatility', () => {
    /*
     * The ratchet. This number was 349 and is now 0; it exists as an assertion rather than as a
     * one-off cleanup because the thing that let it reach 349 was that nothing ever counted it.
     */
    expect(
      UNCLASSIFIED_SOURCES.map((s) => s.id),
      'a source carries no volatility, so nothing will ever schedule it for re-verification',
    ).toEqual([]);
  });

  it('the review queue covers the whole corpus, not the part already dealt with', () => {
    /*
     * THE defect of this wave, and the first version of this guard could not detect it.
     *
     * It asserted only that the queue's length equalled the corpus — which stays true if the
     * default narrows back to `CLASSIFIED_SOURCES`, because every source is now classified and the
     * two sets have the same members. A mutation proof that narrowed the default went green.
     *
     * So the identity of the default input is asserted as well. Lengths coincide; references do
     * not, and it is the reference that decides what happens the day a source loses its
     * classification.
     */
    expect(reviewQueue(AS_OF).length, 'the freshness queue no longer covers every source').toBe(
      SOURCES.length,
    );
    expect(
      FRESHNESS_QUEUE_INPUT,
      'the freshness queue assesses a filtered subset by default, which is how the gap hid',
    ).toBe(SOURCES);
  });

  it('an unclassified source reaches the queue and is tiered `unclassified`', () => {
    /*
     * The tier was documented and unreachable. This proves the path exists, using a source that is
     * not in the corpus, so the guard keeps working after the corpus is fully classified.
     */
    const orphan = fakeSource({ id: 'orphan', volatility: undefined });
    const queue = reviewQueue(AS_OF, [orphan]);
    expect(queue).toHaveLength(1);
    expect(queue[0]!.assessment.tier).toBe('unclassified');
    expect(queue[0]!.assessment.reason).toBe('no volatility classification');
  });

  it('`unclassified` sorts above `fixed`, because one is a defect and the other is an answer', () => {
    const rank = (t: string) => REVIEW_TIERS.indexOf(t as (typeof REVIEW_TIERS)[number]);
    expect(rank('overdue')).toBeLessThan(rank('due'));
    expect(rank('due')).toBeLessThan(rank('scheduled'));
    expect(rank('scheduled')).toBeLessThan(rank('unclassified'));
    expect(rank('unclassified')).toBeLessThan(rank('fixed'));
  });

  it('the queue actually sorts in the documented order', () => {
    /*
     * The declared order and the applied order were two separate lists, and a mutation proof
     * changed one without the other noticing. This asserts the behaviour rather than the
     * declaration: a hand-built set of one source per tier must come back in REVIEW_TIERS order.
     */
    const probes = [
      fakeSource({ id: 'p-fixed', volatility: 'fixed' }),
      fakeSource({ id: 'p-unclassified', volatility: undefined }),
      fakeSource({ id: 'p-scheduled', volatility: 'structural', verifiedOn: '2026-09-01' }),
      fakeSource({ id: 'p-due', volatility: 'structural', verifiedOn: '2024-09-01' }),
      fakeSource({ id: 'p-overdue', volatility: 'structural', verifiedOn: '2020-01-01' }),
    ];
    expect(reviewQueue(AS_OF, probes).map((e) => e.assessment.tier)).toEqual([...REVIEW_TIERS]);
  });

  it('CLASSIFIED_SOURCES and the corpus are now the same set', () => {
    expect(CLASSIFIED_SOURCES.length).toBe(SOURCES.length);
  });
});

describe('Wave 79 — `fixed`, and the distinction it does not make', () => {
  it('is in the vocabulary and has no window', () => {
    expect(SOURCE_VOLATILITIES).toContain('fixed');
    expect(
      FRESHNESS_WINDOW_DAYS.fixed,
      'a fixed source was given a window, which is an appointment nobody should keep',
    ).toBeNull();
  });

  it('a fixed source is never overdue for age, however old', () => {
    const ancient = fakeSource({ volatility: 'fixed', verifiedOn: '2016-01-01' });
    const assessment = reviewPriority(ancient, '2036-01-01');
    expect(assessment.tier).toBe('fixed');
    expect(assessment.ageDays).toBeGreaterThan(7000);
    expect(
      assessment.windowDays,
      'a fixed assessment reports a window it was not measured against',
    ).toBeUndefined();
  });

  it('a fixed source IS overdue when its URL stops serving the document', () => {
    /*
     * The half of the rule that an edit is most likely to lose, because "the facts do not change"
     * sounds like it settles the whole question. It does not: a link that no longer serves the
     * cited document cannot support a claim, however permanent the document is. The health rule
     * must therefore win over the fixed rule, and does because it is applied first.
     */
    for (const health of ['redirected', 'unreachable', 'content-changed'] as const) {
      const rotten = fakeSource({ volatility: 'fixed', health });
      expect(
        reviewPriority(rotten, AS_OF).tier,
        `a fixed source with health "${health}" was left out of the queue`,
      ).toBe('overdue');
    }
  });

  it('a fixed source with a future verification date is still a data error', () => {
    const impossible = fakeSource({ volatility: 'fixed', verifiedOn: '2030-01-01' });
    expect(reviewPriority(impossible, AS_OF).tier).toBe('overdue');
    expect(reviewPriority(impossible, AS_OF).reason).toBe('verification date is in the future');
  });

  it('nothing maintained was classified as fixed', () => {
    /*
     * The conservative side of the rule, spot-checked where it matters most. A consolidated
     * statute is maintained to reflect amendment, and calling one `fixed` would remove it from
     * the queue for ever — the one error in this vocabulary that cannot be noticed later.
     */
    const fixed = SOURCES.filter((s) => s.volatility === 'fixed');
    expect(fixed.length, 'the fixed set is empty or has swallowed the corpus').toBeGreaterThan(
      20,
    );
    for (const source of fixed) {
      expect(
        /legislation\.gov\.uk|gesetze-im-internet|boe\.es\/buscar\/act|laws-lois|fedlex\.admin\.ch\/filestore|planalto\.gov\.br/.test(
          source.url ?? '',
        ),
        `${source.id} is a maintained consolidated text classified as fixed`,
      ).toBe(false);
    }
  });

  it('the fixed set is named rather than pattern-matched', () => {
    /*
     * Not a property of the data but of how it was assigned, and it is recorded in the wave's
     * document because a list nobody can see is not a decision anybody can argue with.
     */
    const doc = readFileSync('docs/research/wave-79-source-freshness-and-churn.md', 'utf8');
    for (const source of SOURCES.filter((s) => s.volatility === 'fixed')) {
      expect(doc, `${source.id} is classified fixed but is not listed in the record`).toContain(
        source.id,
      );
    }
  });
});

describe('Wave 79 — classification and enrolment are separate decisions', () => {
  it('classifying a source does not enrol it in monitoring', () => {
    /*
     * The coupling this wave broke. `monitoredSources()` used to read `Boolean(s.volatility)`, so
     * enrolment in a network programme was keyed on a free bookkeeping field. Classifying the rest
     * of the corpus made 337 sources eligible for monitoring as a side effect, and the
     * baseline-acceptance guard failed demanding baselines for all of them.
     *
     * The two decisions are not the same size and must not share a field.
     */
    const classified = SOURCES.filter((s) => s.volatility).length;
    const enrolled = SOURCES.filter((s) => s.monitored === true).length;
    expect(classified, 'the corpus is no longer fully classified').toBe(SOURCES.length);
    expect(
      enrolled,
      'enrolment has grown to match classification, so the two decisions are coupled again',
    ).toBeLessThan(classified);
  });

  it('records the coupling and the sizes of the two decisions', () => {
    const doc = readFileSync('docs/research/wave-79-source-freshness-and-churn.md', 'utf8');
    expect(doc, 'the coupling finding is gone').toMatch(
      /`volatility` was doing two jobs|Enrolment in monitoring was keyed/,
    );
    expect(doc, 'the record no longer says the enrolled set was left unchanged').toMatch(
      /The enrolled\s+set is unchanged|enrolled set is unchanged/,
    );
  });
});

describe('Wave 79 — the churn study says what it cannot say', () => {
  const doc = () =>
    readFileSync('docs/research/wave-79-source-freshness-and-churn.md', 'utf8').replace(
      /\s+/g,
      ' ',
    );

  it('records the observation window rather than a churn rate', () => {
    /*
     * The finding this document exists to protect. Thirteen hours of observation cannot test a
     * 1095-day window, and the tempting summary — 95 transitions across 93 sources — is the most
     * wrong number this platform could publish, because every one of those transitions was this
     * repository changing its own normalizer.
     */
    const text = doc();
    expect(text, 'the observation window is no longer stated').toMatch(
      /observation window is 0\.55 days/,
    );
    expect(text, 'the self-inflicted finding is gone').toMatch(
      /Publisher-caused changes: zero/,
    );
    expect(text, 'the naive rate is no longer shown as the error it would have been').toMatch(
      /single most wrong number ever published on this platform/,
    );
  });

  it('states what would have to be true before a churn figure means anything', () => {
    expect(doc(), 'the conditions for answering the question are gone').toMatch(
      /What would have to be true to answer the question/,
    );
  });

  it('does not claim the windows have been validated', () => {
    const text = doc();
    for (const overclaim of [
      /windows (?:were|are) (?:validated|confirmed|measured)/i,
      /measured churn rate of/i,
      /sources change every \d/i,
    ]) {
      expect(
        overclaim.test(text),
        `the study claims a measurement it does not have: ${overclaim}`,
      ).toBe(false);
    }
    expect(text, 'the study stopped saying the windows are still judgements').toMatch(
      /windows therefore remain editorial judgements/,
    );
  });
});
