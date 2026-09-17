import { describe, expect, it } from 'vitest';
import {
  MANIFEST_MAX_AGE_DAYS,
  MANIFEST_PROBLEMS,
  MANIFEST_SCHEMA_VERSION,
  emptyManifest,
  postureFor,
  verifyManifest,
} from '@/publication/manifest';
import type { ManifestEntry, RevocationManifest } from '@/publication/manifest';
import { POLICY_VERSION } from '@/publication/types';

/**
 * The revocation manifest, and the question that defines a safety artefact.
 *
 * ---------------------------------------------------------------------------
 * WHAT HAPPENS WHEN OUR OWN FILE IS WRONG
 * ---------------------------------------------------------------------------
 * The tempting answer to a corrupt manifest is "treat it as an empty revocation list", and it
 * is the worst available: a truncated file would silently restore trust in everything it was
 * supposed to withdraw, and the build would look completely healthy doing it.
 *
 * So every malformation below produces `degrade`, and the build renders every declared
 * dependant in its fallback state. Pessimistic, publishable, honest.
 *
 * ---------------------------------------------------------------------------
 * THE MANIFEST CANNOT GRANT TRUST
 * ---------------------------------------------------------------------------
 * There is no representable value that does. `state` accepts two values and both reduce trust;
 * an editorial reason code in an automated artefact is a validation failure rather than
 * something to be tidied up. That is the filesystem-level half of the asymmetry: even a fully
 * compromised monitor writing arbitrary JSON here can only take trust away.
 */

const AS_OF = '2026-09-17T12:00:00.000Z';

const known = {
  sourceIds: new Set(['src-a', 'src-b']),
  contentIds: new Set(['guide:alpha', 'module:beta/gamma']),
};

const entry = (over: Partial<ManifestEntry> = {}): ManifestEntry => ({
  sourceId: 'src-a',
  contentId: 'guide:alpha',
  state: 'awaiting-review',
  reason: 'evidence-changed',
  effectiveFrom: AS_OF,
  evidence: { runId: 'run-1', fingerprintPrefix: 'abc123def4567890' },
  restorationRequirement: 'human-acceptance',
  ...over,
});

const manifest = (over: Partial<RevocationManifest> = {}): RevocationManifest => ({
  schema: MANIFEST_SCHEMA_VERSION,
  policyVersion: POLICY_VERSION,
  generatedAt: AS_OF,
  runId: 'run-1',
  entries: [entry()],
  ...over,
});

describe('a well-formed manifest is usable', () => {
  it('accepts a valid manifest and returns its entries', () => {
    const verdict = verifyManifest(manifest(), AS_OF, known);
    expect(verdict.usable).toBe(true);
    expect(verdict.problems).toEqual([]);
    expect(verdict.entries).toHaveLength(1);
    expect(postureFor(verdict)).toBe('trust');
  });

  it('accepts any number of fractional-second digits, UTC only', () => {
    /*
     * The first validator demanded exactly three, because that is what JavaScript's
     * toISOString produces. Python's isoformat emits six, and a generator written in it would
     * have produced a manifest this validator rejected — degrading thirty pages for nothing.
     * Found by a rehearsal, not by review.
     */
    /*
     * All strictly at or before AS_OF. `…00.1Z` would be a hundred milliseconds AFTER it, and
     * the future-dated check has no skew tolerance by design — my first version of this case
     * failed for that reason, which is the check working.
     */
    for (const instant of [
      '2026-09-17T11:59:59Z',
      '2026-09-17T11:59:59.1Z',
      '2026-09-17T12:00:00.000Z',
      '2026-09-17T11:59:59.123456Z',
    ]) {
      expect(
        verifyManifest(manifest({ generatedAt: instant, entries: [] }), AS_OF, known).usable,
        instant,
      ).toBe(true);
    }
    /* And still strict where it matters: no offsets, no bare dates, no local times. */
    for (const instant of ['2026-09-17T12:00:00+01:00', '2026-09-17', '2026-09-17 12:00:00Z']) {
      expect(
        verifyManifest(manifest({ generatedAt: instant, entries: [] }), AS_OF, known).usable,
        instant,
      ).toBe(false);
    }
  });

  it('accepts an empty manifest, which means "nothing to revoke"', () => {
    const verdict = verifyManifest(emptyManifest(AS_OF, 'run-1'), AS_OF, known);
    expect(verdict.usable).toBe(true);
    expect(verdict.entries).toEqual([]);
  });
});

describe('an unusable manifest degrades, never trusts', () => {
  const unusable = (value: unknown, at = AS_OF) => verifyManifest(value, at, known);

  it('refuses a non-object', () => {
    for (const value of [null, 'a string', 42, []]) {
      const verdict = unusable(value);
      expect(verdict.usable, JSON.stringify(value)).toBe(false);
      expect(postureFor(verdict)).toBe('degrade');
      expect(verdict.entries).toEqual([]);
    }
  });

  it('refuses an unsupported schema version rather than importing it best-effort', () => {
    const verdict = unusable(manifest({ schema: 99 }));
    expect(verdict.usable).toBe(false);
    expect(verdict.problems.some((p) => p.problem === 'unsupported-version')).toBe(true);
  });

  it('refuses a manifest written under a different policy version', () => {
    const verdict = unusable(manifest({ policyVersion: 'publication-policy-99' }));
    expect(verdict.usable).toBe(false);
  });

  it('refuses a manifest older than the policy permits', () => {
    /*
     * Slightly longer than the weekly observation cadence, so one missed run is tolerated and
     * two are not. A manifest older than this means the monitor stopped, and trusting it would
     * be treating "nobody has checked" as "nothing is wrong".
     */
    const old = new Date(
      Date.parse(AS_OF) - (MANIFEST_MAX_AGE_DAYS + 1) * 86_400_000,
    ).toISOString();
    const verdict = unusable(manifest({ generatedAt: old }));
    expect(verdict.usable).toBe(false);
    expect(verdict.problems.some((p) => p.problem === 'stale')).toBe(true);
  });

  it('tolerates a manifest within the age limit', () => {
    const recent = new Date(
      Date.parse(AS_OF) - (MANIFEST_MAX_AGE_DAYS - 1) * 86_400_000,
    ).toISOString();
    expect(unusable(manifest({ generatedAt: recent })).usable).toBe(true);
  });

  it('refuses a manifest from the future, with no skew tolerance', () => {
    /*
     * A tolerance would be an invitation. A manifest from the future is either a broken clock
     * or a replay, and neither should be trusted.
     */
    const ahead = new Date(Date.parse(AS_OF) + 3_600_000).toISOString();
    const verdict = unusable(manifest({ generatedAt: ahead }));
    expect(verdict.usable).toBe(false);
    expect(verdict.problems.some((p) => p.problem === 'future-dated')).toBe(true);
  });

  it('judges staleness against the BUILD instant, never against the manifest itself', () => {
    /* Otherwise a future-dated manifest could declare itself fresh forever. */
    const ahead = new Date(Date.parse(AS_OF) + 86_400_000 * 5).toISOString();
    expect(verifyManifest(manifest({ generatedAt: ahead }), AS_OF, known).usable).toBe(false);
    expect(verifyManifest(manifest({ generatedAt: ahead }), ahead, known).usable).toBe(true);
  });

  it('refuses duplicate entries', () => {
    const verdict = unusable(manifest({ entries: [entry(), entry()] }));
    expect(verdict.usable).toBe(false);
    expect(verdict.problems.some((p) => p.problem === 'duplicate-entries')).toBe(true);
  });

  it('refuses an entry naming an unknown source or unknown content', () => {
    expect(
      unusable(manifest({ entries: [entry({ sourceId: 'ghost' })] })).problems.some(
        (p) => p.problem === 'unknown-source',
      ),
    ).toBe(true);
    expect(
      unusable(manifest({ entries: [entry({ contentId: 'guide:ghost' })] })).problems.some(
        (p) => p.problem === 'unknown-content',
      ),
    ).toBe(true);
  });

  it('refuses a missing or malformed generatedAt, runId or effectiveFrom', () => {
    expect(unusable(manifest({ generatedAt: 'yesterday' })).usable).toBe(false);
    expect(unusable(manifest({ runId: '' })).usable).toBe(false);
    expect(unusable(manifest({ entries: [entry({ effectiveFrom: 'soon' })] })).usable).toBe(
      false,
    );
  });

  it('refuses entries that is not an array', () => {
    expect(unusable(manifest({ entries: 'nope' as unknown as ManifestEntry[] })).usable).toBe(
      false,
    );
  });

  it('every declared problem is reachable', () => {
    const reached = new Set<string>();
    const collect = (value: unknown, at = AS_OF) => {
      for (const p of verifyManifest(value, at, known).problems) reached.add(p.problem);
    };
    collect('nope');
    collect(manifest({ schema: 99 }));
    collect(
      manifest({ generatedAt: new Date(Date.parse(AS_OF) - 40 * 86_400_000).toISOString() }),
    );
    collect(manifest({ generatedAt: new Date(Date.parse(AS_OF) + 86_400_000).toISOString() }));
    collect(manifest({ entries: [entry(), entry()] }));
    collect(manifest({ entries: [entry({ sourceId: 'ghost' })] }));
    collect(manifest({ entries: [entry({ contentId: 'guide:ghost' })] }));
    /* `missing` and `unparseable` are produced by the reader in src/lib, not by the verifier. */
    for (const problem of MANIFEST_PROBLEMS) {
      if (problem === 'missing' || problem === 'unparseable') continue;
      expect(reached, `${problem} is declared but unreachable`).toContain(problem);
    }
  });
});

describe('the manifest cannot grant trust', () => {
  it('refuses any state but the two that reduce trust', () => {
    for (const state of [
      'confirmed',
      'confirmation-expiring',
      'historical',
      'withdrawn',
      'unknown',
    ]) {
      const verdict = verifyManifest(
        manifest({ entries: [entry({ state: state as ManifestEntry['state'] })] }),
        AS_OF,
        known,
      );
      expect(verdict.usable, `state ${state} was accepted`).toBe(false);
      expect(
        verdict.problems.some((p) => p.detail.includes('which automation may not set')),
        `state ${state} was not refused for the right reason`,
      ).toBe(true);
    }
  });

  it('accepts the two states that do reduce trust', () => {
    for (const state of ['awaiting-review', 'unavailable'] as const) {
      expect(
        verifyManifest(manifest({ entries: [entry({ state })] }), AS_OF, known).usable,
      ).toBe(true);
    }
  });

  it('refuses an editorial reason code in an automated artefact', () => {
    for (const reason of ['editor-accepted', 'editor-restored'] as const) {
      const verdict = verifyManifest(manifest({ entries: [entry({ reason })] }), AS_OF, known);
      expect(verdict.usable, `reason ${reason} was accepted`).toBe(false);
    }
  });

  it('refuses an unknown reason code', () => {
    expect(
      verifyManifest(
        manifest({ entries: [entry({ reason: 'because-i-said-so' as never })] }),
        AS_OF,
        known,
      ).usable,
    ).toBe(false);
  });
});

describe('the manifest carries nothing unbounded', () => {
  it('refuses a fingerprint prefix longer than sixteen hex characters', () => {
    /*
     * A full digest is not needed to identify a state, and an unbounded string here is a
     * channel for arbitrary third-party content to reach a build.
     */
    expect(
      verifyManifest(
        manifest({
          entries: [entry({ evidence: { runId: 'r', fingerprintPrefix: 'a'.repeat(64) } })],
        }),
        AS_OF,
        known,
      ).usable,
    ).toBe(false);
    expect(
      verifyManifest(
        manifest({
          entries: [entry({ evidence: { runId: 'r', fingerprintPrefix: 'not-hex-at-all' } })],
        }),
        AS_OF,
        known,
      ).usable,
    ).toBe(false);
  });

  it('has no field for a body, a diagnostic, a path or a stack', () => {
    const keys = Object.keys(entry());
    for (const forbidden of [
      'body',
      'html',
      'diagnostic',
      'stack',
      'path',
      'error',
      'message',
    ]) {
      expect(keys, `the entry shape has a ${forbidden} field`).not.toContain(forbidden);
    }
  });
});
