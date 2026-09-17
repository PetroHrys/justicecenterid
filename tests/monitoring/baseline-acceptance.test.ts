import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { SOURCES } from '@/content/sources';
import { monitoredSources, policyFor } from '@/monitoring/policy';

/**
 * Wave 60 - the committed baseline, held to what it is allowed to contain.
 *
 * ---------------------------------------------------------------------------
 * WHY THIS FILE EXISTS, WRITTEN AFTER GETTING IT WRONG
 * ---------------------------------------------------------------------------
 * Accepting a baseline is an editorial act. It says: a person has read this document and is
 * willing to treat its current content as the reference against which future change is
 * measured. Everything downstream - change classification, revocation, the publication state of
 * a page - rests on that having actually happened.
 *
 * While integrating Wave 57 and 58's sources, the acceptance loop selected its targets with
 * `policyFor(source).eligible` instead of `monitoredSources()`. Those are not the same set:
 * `monitoredSources` is the sources that carry a `volatility`, which is how this platform says
 * "this is in the monitoring programme", and `policyFor` will happily return an eligible policy
 * for a source nobody ever put in it. The loop accepted 234 baselines for documents no one had
 * reviewed. It was caught by the entry count, reverted with `git checkout`, and redone.
 *
 * Nothing in the codebase would have caught it. These tests would have, immediately.
 *
 * The distinction they hold is narrow and it is the whole point: the baseline may contain an
 * accepted entry ONLY for a source that is in the monitoring programme and that policy will
 * actually fetch. An entry for anything else is either a document nobody reviewed, or a promise
 * of monitoring that will never run.
 */

const BASELINE_PATH = 'data/monitoring/baseline.json';

interface Baseline {
  schema: number;
  updatedOn: string;
  entries: Record<
    string,
    { acceptedOn: string; fingerprint: string; normalizerVersion: string }
  >;
}

const baseline = JSON.parse(readFileSync(BASELINE_PATH, 'utf8')) as Baseline;
const entries = Object.keys(baseline.entries);

/** Sources in the monitoring programme: the ones that declare a volatility. */
const candidates = monitoredSources(SOURCES);
const observable = new Set(candidates.filter((s) => policyFor(s).eligible).map((s) => s.id));
const byId = new Map(SOURCES.map((s) => [s.id, s]));

describe('Wave 60 - every accepted baseline entry earned its place', () => {
  it('has entries at all, so the checks below are not vacuous', () => {
    expect(entries.length).toBeGreaterThan(100);
  });

  it('every entry names a source that still exists', () => {
    const ghosts = entries.filter((id) => !byId.has(id));
    expect(ghosts, 'baseline entries for sources that no longer exist').toEqual([]);
  });

  it('every entry names a source that is IN the monitoring programme', () => {
    /*
     * The check that would have caught the mistake this file was written after. A source
     * without a `volatility` is not in the programme, and accepting a baseline for it claims a
     * review that did not happen.
     */
    const inProgramme = new Set(candidates.map((s) => s.id));
    const strays = entries.filter((id) => !inProgramme.has(id));
    expect(
      strays.length,
      `baseline entries for sources outside the monitoring programme: ${strays.slice(0, 5).join(', ')}`,
    ).toBe(0);
  });

  it('every entry names a source policy will actually fetch', () => {
    /*
     * The other direction of the same rule. An accepted baseline for a manual-only source is a
     * claim that automation is watching something it will never request.
     */
    const unfetchable = entries.filter((id) => !observable.has(id));
    expect(
      unfetchable.length,
      `baseline entries for sources no run will observe: ${unfetchable.slice(0, 5).join(', ')}`,
    ).toBe(0);
  });

  it('every observable source has an accepted baseline, so none is silently unwatched', () => {
    const unwatched = [...observable].filter((id) => !baseline.entries[id]);
    expect(
      unwatched.length,
      `observable sources with no accepted baseline: ${unwatched.slice(0, 5).join(', ')}`,
    ).toBe(0);
  });

  it('every entry carries an acceptance date', () => {
    for (const [id, entry] of Object.entries(baseline.entries)) {
      expect(entry.acceptedOn, `${id} has no acceptance date`).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });

  it('a content-monitored entry carries a fingerprint, and an availability-only one does not', () => {
    /*
     * The first version of this test demanded a fingerprint on every entry and failed on nine,
     * which was the test being wrong rather than the data. An availability-only source is
     * fetched to see whether it still resolves, not to compare its bytes - official PDFs embed
     * generation timestamps that change the bytes without changing the document, which is
     * exactly why that mode exists.
     *
     * So the rule is conditional, and both halves matter: a content source WITHOUT a
     * fingerprint could never be compared, and an availability source WITH one would mean the
     * runner had started hashing something it was told not to.
     */
    let content = 0;
    let availability = 0;
    for (const [id, entry] of Object.entries(baseline.entries)) {
      const mode = policyFor(byId.get(id)!).mode;
      if (mode === 'content') {
        content += 1;
        expect(entry.fingerprint, `${id} is content-monitored with no fingerprint`).toMatch(
          /^[0-9a-f]{64}$/,
        );
        expect(entry.normalizerVersion, `${id} has no normalizer version`).toBeTruthy();
      } else if (mode === 'availability') {
        availability += 1;
        expect(
          entry.fingerprint,
          `${id} is availability-only but carries a content fingerprint`,
        ).toBeUndefined();
      }
    }
    /* Both branches must actually run, or the test proves nothing about either. */
    expect(content, 'no content-monitored entries were checked').toBeGreaterThan(0);
    expect(availability, 'no availability-only entries were checked').toBeGreaterThan(0);
  });

  it('no entry was accepted for a source whose own record says it is manual-only', () => {
    for (const id of entries) {
      const source = byId.get(id)!;
      const policy = policyFor(source);
      expect(
        policy.eligible,
        `${id} is accepted but its policy says it will not be fetched`,
      ).toBe(true);
    }
  });
});

describe('Wave 60 - acceptance stays a person’s action', () => {
  it('the scheduled workflows never pass --accept', () => {
    /*
     * Also asserted in tests/publication/authority.test.ts, from the publication side. Repeated
     * here from the monitoring side on purpose: this is the rule that keeps every entry above
     * meaningful, and a rule with one guard is a rule with one accident between it and gone.
     */
    for (const file of ['source-monitor.yml', 'publication-safety.yml']) {
      const text = readFileSync(`.github/workflows/${file}`, 'utf8')
        .split('\n')
        .map((line) => (/^\s*#/.test(line) ? '' : line.replace(/\s+#.*$/, '')))
        .join('\n');
      expect(text, `${file} accepts evidence`).not.toMatch(/--accept/);
    }
  });

  it('the runner treats --accept as opt-in, never as a default', () => {
    const runner = readFileSync('scripts/monitoring/run.mjs', 'utf8');
    expect(runner).toMatch(/const accept = flag\('accept'\)/);
    expect(runner, 'accepting became conditional on something other than the flag').toMatch(
      /^if \(accept\) \{/m,
    );
  });
});
