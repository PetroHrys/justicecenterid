import { describe, expect, it } from 'vitest';
import { CHANGE_CLASSES, classifyChange } from '@/monitoring/history';
import type { BaselineEntry } from '@/monitoring/history';
import type { Observation } from '@/monitoring/types';

/**
 * Wave 61 - an availability check that succeeded is not a failed comparison.
 *
 * ---------------------------------------------------------------------------
 * FOUND BY THE FIRST REAL RUN, NOT BY A TEST
 * ---------------------------------------------------------------------------
 * The publication-safety workflow ran for the first time in Wave 61 and generated nineteen
 * revocations against sixteen content units. Nine of the sources behind them were
 * availability-only - official PDFs and statute pages that carry no fingerprint BY DESIGN,
 * because they embed generation timestamps that change the bytes without changing the document.
 *
 * Comparing one of those to its baseline returned `baseline-not-content`, which classified as
 * `not-comparable`, which the revocation generator maps to `evidence-not-comparable` and
 * revokes on. Every availability-only source in the corpus would therefore have revoked its
 * dependants on every scheduled run, for ever, while behaving exactly as designed.
 *
 * The direction of the failure was safe: it over-revoked rather than under-revoked, and pages
 * would have degraded rather than gone stale. But the monitoring runner's own header says why
 * that is not good enough - "a scheduled job that goes red because a publisher had a bad night
 * teaches everyone to ignore it, and then it is not a monitor, it is a decoration". A weekly
 * false positive on nine sources is that, on a schedule.
 *
 * These tests hold the distinction that fixes it. `availability-confirmed` says the document
 * still answers and says nothing whatever about its content, because nobody looked.
 */

const AT = '2026-09-17T10:00:00.000Z';

function availabilityObservation(over: Partial<Observation> = {}): Observation {
  return {
    sourceId: 'src-pdf',
    observedAt: AT,
    outcome: 'availability-observed',
    status: 200,
    finalUrl: 'https://example.gov/doc.pdf',
    redirects: 0,
    ...over,
  } as Observation;
}

function availabilityBaseline(over: Partial<BaselineEntry> = {}): BaselineEntry {
  return {
    sourceId: 'src-pdf',
    acceptedOn: '2026-09-01',
    observedAt: '2026-09-01T10:00:00.000Z',
    outcome: 'availability-observed',
    finalUrl: 'https://example.gov/doc.pdf',
    ...over,
  } as BaselineEntry;
}

describe('Wave 65 - the class needs an availability check on BOTH sides', () => {
  /*
   * The branch is guarded by two equalities, and each was found under mutation to be doing
   * work no test held. Widening either turns "the document still answers" into "something
   * happened and nobody could compare it", which is the false reassurance this class exists to
   * avoid - and it fails SILENT rather than loud, because the class does not revoke.
   */

  it('an observation that did not observe availability never reaches the class', () => {
    for (const outcome of ['access-blocked', 'request-failed', 'not-found'] as const) {
      const change = classifyChange(
        availabilityBaseline(),
        availabilityObservation({ outcome, status: 403 } as Partial<Observation>),
      );
      expect(
        change.class,
        `an observation with outcome ${outcome} was classified as availability-confirmed`,
      ).not.toBe('availability-confirmed');
    }
  });

  it('a baseline that never observed availability never reaches the class', () => {
    for (const outcome of ['access-blocked', 'request-failed'] as const) {
      const change = classifyChange(
        availabilityBaseline({ outcome } as Partial<BaselineEntry>),
        availabilityObservation(),
      );
      expect(
        change.class,
        `a baseline with outcome ${outcome} was treated as an availability baseline`,
      ).not.toBe('availability-confirmed');
    }
  });
});

describe('Wave 61 - an availability-only source that still answers', () => {
  it('is its own class, not a failed comparison', () => {
    const change = classifyChange(availabilityBaseline(), availabilityObservation());
    expect(
      change.class,
      'an availability-only source that answered was reported as not comparable, which revokes',
    ).toBe('availability-confirmed');
  });

  it('claims nothing about the content', () => {
    const change = classifyChange(availabilityBaseline(), availabilityObservation());
    expect(
      change.reason,
      'the reason overstates what an availability check establishes',
    ).toMatch(/availability only|nothing is claimed about its content/i);
    expect(change.reason, 'the reason claims the content is unchanged').not.toMatch(
      /content is identical|unchanged content/i,
    );
  });

  it('the class exists in the declared vocabulary', () => {
    expect(CHANGE_CLASSES as readonly string[]).toContain('availability-confirmed');
  });

  it('still reports a destination change, which availability CAN establish', () => {
    /*
     * The half that must not be lost. A source answering from somewhere else is a fact about the
     * source, and an availability check is entirely capable of noticing it.
     */
    const change = classifyChange(
      availabilityBaseline(),
      availabilityObservation({ finalUrl: 'https://example.gov/moved/doc.pdf' }),
    );
    expect(
      change.class,
      'a moved availability-only source was reported as if nothing happened',
    ).not.toBe('availability-confirmed');
  });

  it('does not swallow an inconclusive observation', () => {
    /* A blocked or failed fetch says nothing, and must not read as confirmation. */
    const change = classifyChange(
      availabilityBaseline(),
      availabilityObservation({ outcome: 'access-blocked' }),
    );
    expect(change.class, 'a blocked fetch was reported as availability confirmed').toBe(
      'inconclusive',
    );
  });

  it('does not apply to a content-monitored source', () => {
    /*
     * The narrowness is the point. A CONTENT source whose baseline cannot be compared - a
     * normalizer upgrade, a changed content type - must still classify as not-comparable and
     * still revoke, because there the comparison genuinely failed.
     */
    const change = classifyChange(
      {
        ...availabilityBaseline(),
        outcome: 'content-observed',
        fingerprint: 'a'.repeat(64),
        normalizerVersion: 'html-text-1',
      } as BaselineEntry,
      {
        ...availabilityObservation(),
        outcome: 'content-observed',
        fingerprint: 'b'.repeat(64),
        normalizerVersion: 'html-text-2',
      } as Observation,
    );
    expect(
      change.class,
      'a content source with an incomparable baseline stopped revoking',
    ).toBe('not-comparable');
  });
});

describe('Wave 61 - the revocation generator does not revoke on it', () => {
  it('availability-confirmed is absent from the revocation map', async () => {
    const { readFileSync } = await import('node:fs');
    const generator = readFileSync('scripts/publication/generate-manifest.mjs', 'utf8');
    const map = /const REVOKING = \{[\s\S]*?\};/.exec(generator)?.[0] ?? '';
    expect(map.length, 'the revocation map was not found').toBeGreaterThan(0);
    expect(
      map,
      'availability-confirmed entered the revocation map — an available document would revoke its dependants',
    ).not.toMatch(/availability-confirmed/);
    /* And the classes that SHOULD revoke are still there. */
    for (const revoking of ['content-differs', 'not-comparable', 'destination-changed']) {
      expect(map, `${revoking} stopped revoking`).toMatch(new RegExp(revoking));
    }
  });
});
