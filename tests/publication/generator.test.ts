import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { verifyManifest } from '@/publication/manifest';
import { UNAVAILABILITY_THRESHOLD_RUNS } from '@/publication/types';

/**
 * The generator, exercised rather than read.
 *
 * ---------------------------------------------------------------------------
 * WHY THIS FILE EXISTS
 * ---------------------------------------------------------------------------
 * The first version of these guarantees was asserted by reading the generator's SOURCE — that
 * `inconclusive` is absent from the `REVOKING` map, that `UNAVAILABILITY_THRESHOLD_RUNS` is
 * mentioned somewhere, that `writeSync` precedes `renameSync`. A mutation battery showed what
 * that is worth: the threshold comparison could be changed to `< 0`, the deduplication removed,
 * and the fingerprint slice deleted, and every one of those guards still passed. They proved the
 * file contained certain words, not that it behaved a certain way.
 *
 * So this file runs the real script against synthetic reports and reads what it produced. Every
 * assertion here is about an artefact, not about a string in a source file.
 *
 * `ie-garda-trainee-booklet-2024` is used throughout because it is the widest source in the
 * declared graph: nine dependants, so an over-revocation would be visible and a missing
 * revocation would be too.
 */

const GENERATOR = 'scripts/publication/generate-manifest.mjs';
const WIDE_SOURCE = 'ie-garda-trainee-booklet-2024';

const workspace = mkdtempSync(join(tmpdir(), 'jcid-generator-'));
afterAll(() => rmSync(workspace, { recursive: true, force: true }));

let sequence = 0;

/** Run the real generator on a report and return the manifest it wrote. */
function generate(report: unknown): {
  entries: Array<Record<string, unknown>>;
  raw: Record<string, unknown>;
} {
  const id = `run-${(sequence += 1)}`;
  const reportPath = join(workspace, `${id}-report.json`);
  const outPath = join(workspace, `${id}-revocations.json`);
  writeFileSync(reportPath, JSON.stringify(report));
  execFileSync('node', [GENERATOR, `--report=${reportPath}`, `--out=${outPath}`], {
    stdio: 'pipe',
  });
  const raw = JSON.parse(readFileSync(outPath, 'utf8')) as Record<string, unknown>;
  return { entries: raw.entries as Array<Record<string, unknown>>, raw };
}

const change = (klass: string, extra: Record<string, unknown> = {}) => ({
  sourceId: WIDE_SOURCE,
  class: klass,
  ...extra,
});

describe('the generator revokes for the right reasons', () => {
  it('a content change revokes every declared dependant, and nothing else', () => {
    const { entries } = generate({ runId: 'r1', changes: [change('content-differs')] });
    expect(entries.length, 'the blast radius is not the declared set').toBe(9);
    for (const entry of entries) {
      expect(entry.sourceId).toBe(WIDE_SOURCE);
      expect(entry.reason).toBe('evidence-changed');
    }
  });

  it('an inconclusive observation revokes nothing at all', () => {
    /*
     * Scenario 28/29, proved by running the thing. A 403 or a DNS failure is a fact about our
     * access, not about the document. If this ever produces an entry, one bad afternoon at a
     * publisher takes nine pages down.
     */
    const { entries } = generate({
      runId: 'r2',
      changes: [change('inconclusive'), change('unchanged'), change('')],
    });
    expect(entries, 'inconclusive observations revoke').toEqual([]);
  });

  it('every state it emits reduces trust, and the verifier accepts the file', () => {
    const { raw, entries } = generate({
      runId: 'r3',
      changes: [change('content-differs'), change('destination-changed')],
      observations: [
        {
          sourceId: 'nz-police-eligibility',
          consecutiveUnobserved: UNAVAILABILITY_THRESHOLD_RUNS,
        },
      ],
    });
    for (const entry of entries) {
      expect(
        ['awaiting-review', 'unavailable'],
        `the generator emitted ${entry.state}`,
      ).toContain(entry.state);
    }
    /*
     * Verified a minute AFTER it was written, not at a module-load instant. The verifier rejects
     * a future-dated manifest with no skew allowance, and the generator stamps `generatedAt` at
     * run time — so a fixed `new Date()` captured when this file loaded is milliseconds early and
     * fails for a reason that has nothing to do with the generator. A rehearsal made exactly this
     * mistake and reported a correct system as broken.
     */
    const asOf = new Date(Date.parse(raw.generatedAt as string) + 60_000).toISOString();
    const verdict = verifyManifest(raw, asOf, {
      contentIds: new Set(entries.map((e) => e.contentId as string)),
      sourceIds: new Set(entries.map((e) => e.sourceId as string)),
    });
    expect(verdict.problems, 'the generator wrote a manifest its own verifier refuses').toEqual(
      [],
    );
    expect(verdict.usable).toBe(true);
  });
});

describe('the unavailability threshold is a count, not a decoration', () => {
  const observation = (runs: number) => ({
    runId: 'u',
    observations: [{ sourceId: WIDE_SOURCE, consecutiveUnobserved: runs }],
  });

  it('one missed run revokes nothing', () => {
    expect(generate(observation(1)).entries, 'revokes below the threshold').toEqual([]);
  });

  it(`${UNAVAILABILITY_THRESHOLD_RUNS - 1} missed runs still revoke nothing`, () => {
    expect(
      generate(observation(UNAVAILABILITY_THRESHOLD_RUNS - 1)).entries,
      'revokes below the threshold',
    ).toEqual([]);
  });

  it('reaching the threshold marks the dependants unavailable', () => {
    const { entries } = generate(observation(UNAVAILABILITY_THRESHOLD_RUNS));
    expect(entries.length, 'sustained unavailability revokes nothing').toBe(9);
    for (const entry of entries) {
      expect(entry.state).toBe('unavailable');
      expect(entry.reason).toBe('evidence-unavailable-beyond-policy');
      expect(entry.restorationRequirement).toBe('automatic-if-evidence-identical');
    }
  });
});

describe('the manifest it writes is bounded and deterministic', () => {
  it('a source reported twice produces one entry per content, not two', () => {
    const { entries } = generate({
      runId: 'd',
      changes: [change('content-differs'), change('not-comparable')],
    });
    const ids = entries.map((e) => e.contentId);
    expect(new Set(ids).size, 'duplicate entries').toBe(ids.length);
  });

  it('a change and a sustained unavailability for one source do not both land', () => {
    const { entries } = generate({
      runId: 'd2',
      changes: [change('content-differs')],
      observations: [
        { sourceId: WIDE_SOURCE, consecutiveUnobserved: UNAVAILABILITY_THRESHOLD_RUNS },
      ],
    });
    const ids = entries.map((e) => e.contentId);
    expect(new Set(ids).size, 'duplicate entries').toBe(ids.length);
  });

  it('a long fingerprint is truncated before it reaches the manifest', () => {
    /*
     * The manifest is a public build input. A fingerprint is evidence of a change, not a copy of
     * the document — a prefix is enough to correlate with a monitoring run, and anything longer
     * starts carrying content we never decided to publish.
     */
    const { entries } = generate({
      runId: 'f',
      changes: [change('content-differs', { currentFingerprint: 'a'.repeat(128) })],
    });
    for (const entry of entries) {
      const evidence = entry.evidence as { fingerprintPrefix?: string };
      expect(evidence.fingerprintPrefix, 'the fingerprint is unbounded').toHaveLength(16);
    }
  });

  it('entries come out sorted, so an unchanged observation produces an unchanged file', () => {
    const report = {
      runId: 's',
      changes: [
        change('content-differs'),
        { sourceId: 'nz-police-eligibility', class: 'destination-changed' },
      ],
    };
    const first = generate(report);
    const second = generate(report);
    const key = (e: Record<string, unknown>) => `${e.contentId}|${e.sourceId}`;
    expect(first.entries.map(key)).toEqual([...first.entries.map(key)].sort());
    expect(second.entries.map(key)).toEqual(first.entries.map(key));
  });
});
