import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  CHANGE_CLASSES,
  COMPARABILITY_REASONS,
  classifyChange,
  needsReview,
  acceptObservation,
  emptyBaseline,
  type BaselineEntry,
} from '@/monitoring/history';
import { NORMALIZER_VERSION } from '@/monitoring/normalize';
import { scopeIdentity } from '@/monitoring/surface';
import { mayAutoRenew } from '@/publication/lease';
import type { Observation } from '@/monitoring/types';

/**
 * Wave 70 — telling apart the things that used to be one thing.
 *
 * ---------------------------------------------------------------------------
 * THE QUESTION EVERY ROW OF A MONITORING REPORT HAS TO ANSWER
 * ---------------------------------------------------------------------------
 * Was this a fact about the document, or a fact about the way we looked at it?
 *
 * Before this programme there were three answers where there needed to be six, and the
 * collapsing went in the dangerous direction: an evidence region that had vanished arrived as
 * `unchanged`, and a normalizer improvement arrived as a revocation for every dependant in the
 * corpus. One hid a real change; the other invented a hundred.
 */

const AT = '2026-09-18T10:00:00.000Z';

const baseline = (over: Partial<BaselineEntry> = {}): BaselineEntry => ({
  sourceId: 'src',
  url: 'https://example.gov/a',
  contentType: 'text/html',
  fingerprint: 'abc',
  normalizerVersion: NORMALIZER_VERSION,
  outcome: 'content-observed',
  observedAt: AT,
  acceptedOn: '2026-09-01',
  history: [],
  ...over,
});

const observed = (over: Partial<Observation> = {}): Observation =>
  ({
    sourceId: 'src',
    requestedUrl: 'https://example.gov/a',
    observedAt: AT,
    outcome: 'content-observed',
    contentType: 'text/html',
    fingerprint: 'abc',
    normalizerVersion: NORMALIZER_VERSION,
    ...over,
  }) as Observation;

describe('Wave 70 — the review queue distinguishes what it must', () => {
  it('evidence that changed enters review', () => {
    expect(
      needsReview(classifyChange(baseline(), observed({ fingerprint: 'zzz' })).class),
    ).toBe(true);
  });

  it('an evidence region that disappeared enters review, and is not unchanged', () => {
    const change = classifyChange(
      baseline(),
      observed({ outcome: 'evidence-scope-missing', fingerprint: undefined }),
    );
    expect(change.class).toBe('evidence-scope-missing');
    expect(change.class).not.toBe('unchanged');
    expect(needsReview(change.class), 'a vanished region reached nobody').toBe(true);
  });

  it('an observation target that moved enters review', () => {
    const change = classifyChange(
      baseline(),
      observed({ finalUrl: 'https://example.gov/moved' }),
    );
    expect(change.class).toBe('destination-changed');
    expect(needsReview(change.class)).toBe(true);
  });

  it('a technical failure says nothing about the document and does not enter review', () => {
    const change = classifyChange(
      baseline(),
      observed({ outcome: 'timeout', fingerprint: undefined }),
    );
    expect(change.class).toBe('inconclusive');
    expect(needsReview(change.class), 'a timeout was filed as editorial work').toBe(false);
  });

  it('a scope or normalizer version change is not comparable, and not a content change', () => {
    for (const over of [
      { scopeIdentity: scopeIdentity({ mode: 'body', version: 1 }) },
      { normalizerVersion: 'html-text-99' },
    ]) {
      const change = classifyChange(
        baseline(),
        observed({ ...over, fingerprint: 'different' }),
      );
      expect(change.class, `${JSON.stringify(over)} was reported as a content change`).toBe(
        'not-comparable',
      );
    }
  });

  it('unchanged scoped evidence is reported as evidence, not as the whole page', () => {
    /*
     * The wording rule, asserted on the reason string a reviewer actually reads. "The page is
     * unchanged" is a claim about a document; what this system can establish is a claim about
     * the region it fingerprinted.
     */
    const change = classifyChange(baseline(), observed());
    expect(change.class).toBe('unchanged');
    expect(
      /the whole page|the entire page|the document is unchanged/i.test(change.reason),
      'an unchanged region was described as an unchanged page',
    ).toBe(false);
  });

  it('every declared class and reason is still reachable', () => {
    /* Vocabulary that cannot happen is vocabulary nobody maintains. */
    const reached = new Set([
      classifyChange(baseline(), observed()).class,
      classifyChange(undefined, observed()).class,
      classifyChange(baseline(), observed({ fingerprint: 'zzz' })).class,
      classifyChange(baseline(), observed({ finalUrl: 'https://example.gov/x' })).class,
      classifyChange(
        baseline(),
        observed({ fingerprint: 'z', finalUrl: 'https://example.gov/x' }),
      ).class,
      classifyChange(baseline(), observed({ normalizerVersion: 'x' })).class,
      classifyChange(baseline(), observed({ outcome: 'timeout', fingerprint: undefined }))
        .class,
      classifyChange(
        baseline({ outcome: 'availability-observed', fingerprint: undefined }),
        observed({ outcome: 'availability-observed', fingerprint: undefined }),
      ).class,
      classifyChange(
        baseline(),
        observed({ outcome: 'evidence-scope-missing', fingerprint: undefined }),
      ).class,
      classifyChange(
        baseline(),
        observed({ outcome: 'extraction-failed', fingerprint: undefined }),
      ).class,
      /* Wave 133: same evidence, a different currency signal. */
      classifyChange(
        baseline({ currencyDigest: 'a'.repeat(64) }),
        observed({ currencyDigest: 'b'.repeat(64) }),
      ).class,
    ]);
    for (const value of CHANGE_CLASSES) {
      expect(reached, `${value} is declared but unreachable`).toContain(value);
    }
    expect(COMPARABILITY_REASONS).toContain('scope-differs');
  });
});

describe('Wave 70 — publication behaviour follows the distinction', () => {
  const generator = readFileSync('scripts/publication/generate-manifest.mjs', 'utf8');

  it('a vanished evidence region never revokes', () => {
    /*
     * A technical extraction failure is not a factual change, and taking pages down for a
     * selector would be the mirror of the defect Wave 66 fixed. It cannot hide anything: it
     * never reads as unchanged, it enters the queue, and it cannot renew a lease.
     */
    const revoking = /const REVOKING = \{([\s\S]*?)\};/.exec(generator)![1]!;
    expect(revoking, 'a scope failure was made to revoke').not.toMatch(
      /evidence-scope-missing/,
    );
  });

  it('incomparability we caused ourselves never revokes', () => {
    /*
     * `not-comparable` covers two different situations. A normalizer improvement or a corrected
     * scope is us changing the ruler; revoking on it would take down every dependant in the
     * corpus on the night of an improvement. Everything else about incomparability is about the
     * far end, and keeps revoking.
     */
    const selfInflicted = /const SELF_INFLICTED = new Set\(\[([\s\S]*?)\]\)/.exec(
      generator,
    )![1]!;
    expect(selfInflicted).toMatch(/normalizer-version-differs/);
    expect(selfInflicted).toMatch(/scope-differs/);
    expect(
      generator,
      'the generator no longer checks which kind of incomparability it has',
    ).toMatch(/SELF_INFLICTED\.has\(change\.comparability\)/);
  });

  it('outside-scope churn alone cannot revoke, because it cannot even be seen', () => {
    /*
     * The strongest form of this guarantee: content outside the evidence scope does not reach
     * the fingerprint at all, so there is nothing for a revocation to be generated FROM.
     */
    const change = classifyChange(baseline(), observed());
    expect(change.class).toBe('unchanged');
    expect(needsReview(change.class)).toBe(false);
  });

  it('automation still cannot approve evidence', () => {
    /* Unchanged by this programme, and asserted here because this is where it would slip. */
    expect(generator, 'the generator learned to write the accepted state').not.toMatch(
      /--accept|acceptObservation/,
    );
  });

  it('a changed scope requires a person, and accepting is not a no-op', () => {
    /*
     * The bug this caught in its own migration: `acceptObservation` short-circuits when nothing
     * has changed, and it did not count a scope change as a change — so re-accepting after a
     * rescope silently did nothing, and the declared scope never reached the stored state.
     */
    const before = acceptObservation(emptyBaseline('2026-09-01'), observed(), '2026-09-01');
    const after = acceptObservation(
      before,
      observed({ scopeIdentity: scopeIdentity({ mode: 'body', version: 1 }) }),
      '2026-09-02',
    );
    expect(
      after.entries.src!.scopeIdentity,
      'a rescope was accepted as a no-op and never stored',
    ).toBe(scopeIdentity({ mode: 'body', version: 1 }));
  });

  it('a scope failure cannot renew a lease even when the fingerprint matches', () => {
    const accepted = {
      fingerprint: 'abc',
      normalizerVersion: NORMALIZER_VERSION,
    } as Parameters<typeof mayAutoRenew>[0];
    expect(
      mayAutoRenew(accepted, {
        outcome: 'content-observed',
        fingerprint: 'abc',
        normalizerVersion: NORMALIZER_VERSION,
        scopeOutcome: 'scope-missing',
      }),
    ).toBe(false);
  });
});

describe('Wave 70 — the report is bounded and stores no page text', () => {
  const runner = readFileSync('scripts/monitoring/run.mjs', 'utf8');

  it('the per-observation rows carry identifiers and enums, never extracted text', () => {
    const block = /surfaces: observations\.map\(\(observation\) => \{([\s\S]*?)\n  \}\),/.exec(
      runner,
    )![1]!;
    for (const field of [
      'sourceId',
      'mode',
      'targetRelation',
      'scopeOutcome',
      'comparability',
      'changeClass',
      'editorialReview',
    ]) {
      expect(block, `the report stopped reporting ${field}`).toMatch(new RegExp(field));
    }
    /* The one free-form field is the system's own reason string, and it is truncated. */
    expect(block, 'the reason field lost its bound').toMatch(/\.slice\(0, 240\)/);
    expect(block, 'the report started carrying normalized text').not.toMatch(/\btext\b/);
  });

  it('no observation record has anywhere to put a response body', () => {
    /*
     * Asserted structurally rather than hoped for. A monitoring system that keeps copies of
     * other people's pages has become an archive, with the copyright exposure that implies.
     */
    const types = readFileSync('src/monitoring/types.ts', 'utf8');
    const observation = /export interface Observation \{([\s\S]*?)\n\}/.exec(types)![1]!;
    expect(observation, 'the Observation record grew a body field').not.toMatch(
      /^\s*(?:body|html|content|rawText)\??:/m,
    );
  });

  it('the scope diagnostics carry counts, an author string, and nothing else', () => {
    const normalize = readFileSync('src/monitoring/normalize.ts', 'utf8');
    const diagnostics = /diagnostics: \{([\s\S]*?)\n  \};/.exec(normalize)![1]!;
    expect(diagnostics).toMatch(/evidenceLength: number/);
    expect(diagnostics).toMatch(/anchorsFound: number/);
    expect(diagnostics, 'the diagnostics grew a field holding page text').not.toMatch(
      /excerpt|snippet|sample|extracted/i,
    );

    /*
     * The declaration is not enough. Vitest transpiles without typechecking, so a field added
     * to a RETURNED object slips past a guard that reads only the interface — which is how a
     * mutation putting `extracted: text.slice(0, 400)` into the diagnostics passed. The
     * extracted text may reach exactly one field, and this is that rule.
     */
    const assignments = [...normalize.matchAll(/(\w+):\s*text\b/g)].map((match) => match[1]!);
    expect(assignments.length, 'nothing was scanned, so this proves nothing').toBeGreaterThan(
      0,
    );
    for (const field of assignments) {
      /* `textLength: text.length` is a count, not the text. Anything else IS the text. */
      expect(
        field === 'text' || /Length$/.test(field),
        `the extracted text reached a field called ${field}`,
      ).toBe(true);
    }
  });
});
