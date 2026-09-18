import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  BASELINE_SCHEMA_VERSION,
  CHANGE_CLASSES,
  COMPARABILITY_REASONS,
  HISTORY_LIMIT,
  acceptObservation,
  classifyChange,
  comparability,
  emptyBaseline,
  needsReview,
  orphanedEntries,
  validateBaseline,
} from '@/monitoring/history';
import type { Baseline, BaselineEntry } from '@/monitoring/history';
import type { Observation } from '@/monitoring/types';
import { SOURCE_HEALTH_STATES } from '@/content/types';
import type { SourceRecord } from '@/content/types';
import { reviewPriority } from '@/content/freshness';

/**
 * Comparison over time, and the three ways a monitor lies about it.
 *
 * ---------------------------------------------------------------------------
 * 1. CLAIMING A CHANGE ON THE FIRST SIGHT OF A SOURCE
 * ---------------------------------------------------------------------------
 * There is nothing to compare against, so the only honest answer is `first-observation`. This
 * is the failure a monitoring system produces on the night it is switched on, when it files a
 * review for every source in the corpus and is switched off by morning.
 *
 * 2. CLAIMING A CHANGE AFTER A NORMALIZER UPGRADE
 * ---------------------------------------------------------------------------
 * Every stored fingerprint differs from every new one, because the version is folded into the
 * digest. A system that called that "changed" would file a hundred spurious reviews in one
 * night. The honest answer is `not-comparable`, and the action is to re-accept the baseline.
 *
 * 3. LETTING A FAILED OBSERVATION OVERWRITE GOOD EVIDENCE
 * ---------------------------------------------------------------------------
 * A 403 must never replace a stored fingerprint with nothing. That would erase the evidence
 * needed to detect the NEXT real change, and it would do it silently — the run after would
 * report `first-observation` and look entirely healthy.
 */

const AT = '2026-09-17T09:00:00.000Z';
const LATER = '2026-09-18T09:00:00.000Z';
const DAY = '2026-09-17';
const NEXT_DAY = '2026-09-18';

const observed = (over: Partial<Observation> = {}): Observation => ({
  sourceId: 'src-a',
  requestedUrl: 'https://example.gov/doc',
  observedAt: AT,
  outcome: 'content-observed',
  contentType: 'text/html',
  fingerprint: 'a'.repeat(64),
  normalizerVersion: 'html-text-1',
  signals: { textLength: 100, headingCount: 2, linkCount: 3 },
  ...over,
});

const accepted = (over: Partial<BaselineEntry> = {}): BaselineEntry => ({
  sourceId: 'src-a',
  url: 'https://example.gov/doc',
  outcome: 'content-observed',
  contentType: 'text/html',
  fingerprint: 'a'.repeat(64),
  normalizerVersion: 'html-text-1',
  observedAt: AT,
  acceptedOn: DAY,
  history: [],
  ...over,
});

describe('comparability decides whether a comparison is even allowed', () => {
  it('two matching content observations are comparable', () => {
    expect(comparability(accepted(), observed())).toBe('comparable');
  });

  it('no baseline is not comparable, and is not a change', () => {
    expect(comparability(undefined, observed())).toBe('no-baseline');
    expect(classifyChange(undefined, observed()).class).toBe('first-observation');
  });

  it('a different normalizer version makes two observations incomparable', () => {
    const reason = comparability(accepted(), observed({ normalizerVersion: 'html-text-2' }));
    expect(reason).toBe('normalizer-version-differs');
    const change = classifyChange(accepted(), observed({ normalizerVersion: 'html-text-2' }));
    expect(change.class).toBe('not-comparable');
    expect(change.reason).toMatch(/re-accept the baseline/);
  });

  it('a different content type makes them incomparable', () => {
    expect(comparability(accepted(), observed({ contentType: 'text/plain' }))).toBe(
      'content-type-differs',
    );
  });

  it('a baseline holding no fingerprint cannot anchor a comparison', () => {
    expect(comparability(accepted({ fingerprint: undefined }), observed())).toBe(
      'baseline-not-content',
    );
    expect(comparability(accepted({ outcome: 'availability-observed' }), observed())).toBe(
      'baseline-not-content',
    );
  });

  it('an observation that is not content cannot be compared', () => {
    expect(
      comparability(
        accepted(),
        observed({ outcome: 'access-blocked', fingerprint: undefined }),
      ),
    ).toBe('observation-not-content');
  });

  it('a mismatched source id is caught rather than silently compared', () => {
    expect(comparability(accepted(), observed({ sourceId: 'src-b' }))).toBe('source-differs');
  });

  it('every declared reason is reachable', () => {
    const reached = new Set([
      comparability(accepted(), observed()),
      comparability(undefined, observed()),
      comparability(accepted(), observed({ normalizerVersion: 'x' })),
      comparability(accepted(), observed({ contentType: 'text/plain' })),
      comparability(accepted({ fingerprint: undefined }), observed()),
      comparability(accepted(), observed({ outcome: 'timeout', fingerprint: undefined })),
      comparability(accepted(), observed({ sourceId: 'other' })),
      comparability(accepted(), observed({ scopeIdentity: 'body/1/' })),
    ]);
    for (const reason of COMPARABILITY_REASONS) {
      expect(reached, `${reason} is declared but unreachable`).toContain(reason);
    }
  });
});

describe('change classification', () => {
  it('identical content is unchanged', () => {
    const change = classifyChange(accepted(), observed());
    expect(change.class).toBe('unchanged');
    expect(needsReview(change.class)).toBe(false);
  });

  it('a different fingerprint is content-differs and carries both digests', () => {
    const change = classifyChange(accepted(), observed({ fingerprint: 'b'.repeat(64) }));
    expect(change.class).toBe('content-differs');
    expect(change.previousFingerprint).toBe('a'.repeat(64));
    expect(change.currentFingerprint).toBe('b'.repeat(64));
    expect(needsReview(change.class)).toBe(true);
  });

  it('identical content from a new destination is destination-changed', () => {
    const change = classifyChange(
      accepted(),
      observed({ finalUrl: 'https://example.gov/moved' }),
    );
    expect(change.class).toBe('destination-changed');
    expect(change.previousUrl).toBe('https://example.gov/doc');
    expect(change.currentUrl).toBe('https://example.gov/moved');
    expect(needsReview(change.class)).toBe(true);
  });

  it('a move AND a rewrite are reported as both, not as one', () => {
    const change = classifyChange(
      accepted(),
      observed({ finalUrl: 'https://example.gov/moved', fingerprint: 'c'.repeat(64) }),
    );
    expect(change.class).toBe('content-and-destination-differ');
  });

  it('an inconclusive observation is never a change', () => {
    for (const outcome of [
      'access-blocked',
      'timeout',
      'rate-limited',
      'unreachable',
    ] as const) {
      const change = classifyChange(
        accepted(),
        observed({ outcome, fingerprint: undefined, normalizerVersion: undefined }),
      );
      expect(change.class, outcome).toBe('inconclusive');
      expect(needsReview(change.class)).toBe(false);
    }
  });

  it('a destination move is still surfaced when the content is not comparable', () => {
    /*
     * The case a normalizer upgrade would otherwise hide. A source that started redirecting
     * elsewhere is a fact about the source, and it must not disappear because our own
     * comparator changed on the same night.
     */
    const change = classifyChange(
      accepted(),
      observed({ normalizerVersion: 'html-text-2', finalUrl: 'https://elsewhere.gov/doc' }),
    );
    expect(change.class).toBe('not-comparable');
    expect(change.previousUrl).toBe('https://example.gov/doc');
    expect(change.currentUrl).toBe('https://elsewhere.gov/doc');
  });

  it('classifies nothing semantically', () => {
    /*
     * Deliberately absent from the vocabulary. This system compares a digest of normalized
     * text; it has no idea what a sentence means, and a label implying otherwise would be the
     * most damaging thing it could publish.
     */
    for (const forbidden of [
      'requirement-changed',
      'deadline-changed',
      'minor',
      'major',
      'verified',
    ]) {
      expect(CHANGE_CLASSES as readonly string[]).not.toContain(forbidden);
    }
  });

  it('is total — every input yields a class', () => {
    const inputs: [BaselineEntry | undefined, Observation][] = [
      [undefined, observed()],
      [accepted(), observed()],
      [accepted(), observed({ fingerprint: 'z'.repeat(64) })],
      [accepted(), observed({ outcome: 'not-found', fingerprint: undefined })],
      [accepted(), observed({ normalizerVersion: 'v9' })],
    ];
    for (const [base, obs] of inputs) {
      expect(CHANGE_CLASSES as readonly string[]).toContain(classifyChange(base, obs).class);
    }
  });
});

describe('accepting a new reference state', () => {
  const base = (): Baseline => ({
    schema: BASELINE_SCHEMA_VERSION,
    updatedOn: DAY,
    entries: { 'src-a': accepted() },
  });

  it('records a changed fingerprint and pushes the old one into history', () => {
    const next = acceptObservation(base(), observed({ fingerprint: 'b'.repeat(64) }), NEXT_DAY);
    const entry = next.entries['src-a']!;
    expect(entry.fingerprint).toBe('b'.repeat(64));
    expect(entry.history).toHaveLength(1);
    expect(entry.history[0]!.fingerprint).toBe('a'.repeat(64));
    expect(next.updatedOn).toBe(NEXT_DAY);
  });

  it('accepting an unchanged source is a NO-OP, so the diff stays readable', () => {
    /*
     * Without this, every accept rewrites timestamps on all hundred-odd entries, and the diff
     * of a run in which one page changed is a hundred changed entries with the real one buried
     * inside. A changed line in the baseline now always means a changed state.
     */
    const before = base();
    expect(acceptObservation(before, observed(), NEXT_DAY)).toBe(before);
  });

  it('NEVER accepts an inconclusive observation over a good fingerprint', () => {
    const before = base();
    for (const outcome of ['access-blocked', 'timeout', 'not-found', 'unreachable'] as const) {
      const after = acceptObservation(
        before,
        observed({ outcome, fingerprint: undefined }),
        NEXT_DAY,
      );
      expect(after, outcome).toBe(before);
      expect(after.entries['src-a']!.fingerprint).toBe('a'.repeat(64));
    }
  });

  it('bounds history, so the file grows with the corpus and not with time', () => {
    let current = base();
    for (let i = 0; i < 20; i += 1) {
      current = acceptObservation(
        current,
        observed({ fingerprint: String(i).padStart(64, '0') }),
        NEXT_DAY,
      );
    }
    expect(current.entries['src-a']!.history.length).toBeLessThanOrEqual(HISTORY_LIMIT);
  });

  it('does not fill the ring with copies of the same state', () => {
    /*
     * Re-accepting a source whose fingerprint is unchanged must not push another copy of it
     * into history. A mutation removed the guard and every test still passed, because each
     * existing case accepts a genuinely different fingerprint — so the ring would have filled
     * with identical entries and pushed the real prior states out of the retention window.
     */
    let current = base();
    current = acceptObservation(current, observed({ fingerprint: 'b'.repeat(64) }), NEXT_DAY);
    /* Same fingerprint, different destination — material, so the entry is rewritten. */
    current = acceptObservation(
      current,
      observed({ fingerprint: 'b'.repeat(64), finalUrl: 'https://example.gov/moved' }),
      NEXT_DAY,
    );
    const fingerprints = current.entries['src-a']!.history.map((h) => h.fingerprint);
    expect(new Set(fingerprints).size, 'history contains duplicate states').toBe(
      fingerprints.length,
    );
    expect(fingerprints).toEqual(['a'.repeat(64)]);
  });

  it('keeps history newest first', () => {
    let current = base();
    current = acceptObservation(current, observed({ fingerprint: 'b'.repeat(64) }), NEXT_DAY);
    current = acceptObservation(current, observed({ fingerprint: 'c'.repeat(64) }), NEXT_DAY);
    const history = current.entries['src-a']!.history;
    expect(history[0]!.fingerprint).toBe('b'.repeat(64));
    expect(history[1]!.fingerprint).toBe('a'.repeat(64));
  });

  it('does not mutate the baseline it was given', () => {
    const before = base();
    const snapshot = JSON.stringify(before);
    acceptObservation(before, observed({ fingerprint: 'd'.repeat(64) }), NEXT_DAY);
    expect(JSON.stringify(before)).toBe(snapshot);
  });

  it('records a first observation with an empty history', () => {
    const next = acceptObservation(emptyBaseline(DAY), observed(), DAY);
    expect(next.entries['src-a']!.history).toEqual([]);
  });
});

describe('the baseline schema is validated, never assumed', () => {
  const valid = (): Baseline => ({
    schema: BASELINE_SCHEMA_VERSION,
    updatedOn: DAY,
    entries: { 'src-a': accepted() },
  });

  it('accepts a well-formed baseline', () => {
    expect(validateBaseline(valid())).toEqual([]);
  });

  it('rejects a non-object', () => {
    expect(validateBaseline(null)).toHaveLength(1);
    expect(validateBaseline('{}')).toHaveLength(1);
  });

  it('rejects an unknown schema version rather than guessing a migration', () => {
    const problems = validateBaseline({ ...valid(), schema: 99 });
    expect(problems.some((p) => p.path === '.schema')).toBe(true);
  });

  it('rejects a baseline with no usable updatedOn', () => {
    /*
     * A baseline whose own date is missing or malformed cannot be reasoned about — the audit
     * reports it, the queue orders by it, and a reviewer reads it. A mutation disabled the
     * check and nothing failed, because every other case supplied a valid one.
     */
    for (const updatedOn of [undefined, '', 'yesterday', 17, null]) {
      const problems = validateBaseline({ ...valid(), updatedOn });
      expect(
        problems.some((p) => p.path === '.updatedOn'),
        `updatedOn ${JSON.stringify(updatedOn)} was accepted`,
      ).toBe(true);
    }
  });

  it('rejects an entry whose key and sourceId disagree', () => {
    const problems = validateBaseline({
      ...valid(),
      entries: { 'src-b': accepted() },
    });
    expect(problems.some((p) => p.problem.includes('sourceId does not match'))).toBe(true);
  });

  it('rejects a fingerprint that is not a digest', () => {
    const problems = validateBaseline({
      ...valid(),
      entries: { 'src-a': accepted({ fingerprint: 'nope' }) },
    });
    expect(problems.some((p) => p.path.endsWith('.fingerprint'))).toBe(true);
  });

  it('rejects a fingerprint with no normalizer version, which cannot be compared', () => {
    const problems = validateBaseline({
      ...valid(),
      entries: { 'src-a': accepted({ normalizerVersion: undefined }) },
    });
    expect(problems.some((p) => p.path.endsWith('.normalizerVersion'))).toBe(true);
  });

  it('rejects history beyond the retention limit', () => {
    const problems = validateBaseline({
      ...valid(),
      entries: {
        'src-a': accepted({
          history: Array.from({ length: HISTORY_LIMIT + 1 }, (_, i) => ({
            fingerprint: String(i).padStart(64, '0'),
            observedAt: AT,
            normalizerVersion: 'html-text-1',
            acceptedOn: DAY,
          })),
        }),
      },
    });
    expect(problems.some((p) => p.problem.includes('exceeds the retention limit'))).toBe(true);
  });

  it('finds entries whose source no longer exists', () => {
    const baseline = {
      ...valid(),
      entries: { 'src-a': accepted(), gone: accepted({ sourceId: 'gone' }) },
    };
    expect(orphanedEntries(baseline, new Set(['src-a']))).toEqual(['gone']);
  });
});

describe('re-running the comparison is deterministic', () => {
  it('produces an identical assessment for identical inputs', () => {
    const a = classifyChange(accepted(), observed({ observedAt: AT }));
    const b = classifyChange(accepted(), observed({ observedAt: LATER }));
    /* The instant differs; the assessment must not. */
    expect(a).toEqual(b);
  });
});

describe('content-changed entered the health vocabulary only once it could be established', () => {
  it('is declared, and means what the comparator can actually show', () => {
    expect(SOURCE_HEALTH_STATES as readonly string[]).toContain('content-changed');
  });

  it('a source marked content-changed is overdue whatever its age', () => {
    /*
     * The point of admitting the value. A URL that still resolves but no longer serves the
     * document that was verified is not "fresh for another two years" because its volatility
     * says so — it is overdue now, and the review queue has to say so.
     */
    const source: SourceRecord = {
      id: 's',
      type: 'government',
      title: 't',
      publisher: 'p',
      url: 'https://example.gov/x',
      volatility: 'structural',
      verifiedOn: '2026-09-17',
      health: 'content-changed',
    };
    const assessment = reviewPriority(source, '2026-09-18');
    expect(assessment.tier).toBe('overdue');
    expect(assessment.reason).toMatch(/content-changed/);
  });

  it('is never written by the monitor — only the comparator names it, and a person acts on it', () => {
    /*
     * The guard that keeps the value honest. The runner reports a difference; it must not
     * reach into the source registry and record a health state, because "the text differs" and
     * "this source no longer supports the claim" are different statements and only a person
     * can make the second.
     */
    const runner = readFileSync('scripts/monitoring/run.mjs', 'utf8');
    expect(runner, 'the runner assigns a health state').not.toMatch(/health\s*[:=]/);
    /*
     * READING the registry is the runner's job; writing to it is not. The first form of this
     * guard forbade the string `sources.ts`, which the import line legitimately contains — a
     * guard that fires on the correct behaviour is a guard that gets deleted.
     */
    expect(runner, 'the runner writes into src/').not.toMatch(
      /(?:writeFileSync|appendFileSync|createWriteStream|renameSync|rmSync|unlinkSync)\s*\(\s*[^)]*src\//,
    );
    expect(runner, 'the only thing the runner writes is the baseline').toMatch(
      /writeBaseline\(next, BASELINE_PATH\)/,
    );
  });
});
