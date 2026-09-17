import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { BUILD_INPUTS, fingerprint } from '../../scripts/build-stamp.mjs';

/**
 * The exported build corresponds to the sources in the working tree.
 *
 * ---------------------------------------------------------------------------
 * WHY THIS IS A TEST
 * ---------------------------------------------------------------------------
 * A large part of this suite reads `out/` and asserts things about the exported HTML: that a
 * publication notice rendered, that no page declares a JobPosting, that a training institution
 * says who runs it. Every one of those is only as true as the build it read.
 *
 * `out/` is untracked and nothing regenerates it, so there are three states and until Wave 60
 * two of them were indistinguishable from success:
 *
 *   1. No build        - those tests skip. Visible, and fine.
 *   2. A current build - they mean what they say.
 *   3. A STALE build   - they pass, and prove something about an artefact that no longer
 *                        corresponds to the source. No output, no warning, no failure.
 *
 * The third is not hypothetical. A mutation battery in this programme rebuilt `out/` with an
 * injected `AggregateRating`, reverted the source, and left the poisoned build behind. The next
 * full run failed three output tests for a change that was no longer in the repository — and it
 * could as easily have gone the other way, passing a guard that should have failed.
 *
 * TIMESTAMPS CANNOT SETTLE THIS, which a first version of this file got wrong. A source file
 * restored seconds after a build is newer than the build and entirely innocent; the tolerance
 * needed to accept that is wide enough to accept the poisoned build too. Content can settle it,
 * so `npm run build` now stamps the export with a hash of every input and this compares.
 */

const OUT = 'out';
const STAMP = join(OUT, '.build-stamp.json');

describe('the exported build corresponds to the sources', () => {
  it.skipIf(!existsSync(OUT))('out/ carries a build stamp', () => {
    expect(
      existsSync(STAMP),
      'out/ exists but was not stamped — it was built before Wave 60, or by something other than npm run build. Run npm run build.',
    ).toBe(true);
  });

  it.skipIf(!existsSync(STAMP))('the stamp matches the sources in the working tree', () => {
    const stamp = JSON.parse(readFileSync(STAMP, 'utf8')) as {
      inputs: string[];
      fingerprint: string;
    };
    expect(stamp.inputs, 'the stamp records different inputs from the stamper').toEqual(
      BUILD_INPUTS,
    );
    expect(
      fingerprint(),
      'out/ was built from different sources than the ones in the working tree — every test that reads the exported HTML is asserting something about a build that no longer exists. Run npm run build.',
    ).toBe(stamp.fingerprint);
  });

  it('the stamper writes the fingerprint it computes', () => {
    /*
     * The stamper is not itself a build input — it cannot be, or every change to it would
     * invalidate an otherwise current build. That leaves it as the one file in this mechanism
     * that can be edited with no test noticing, and writing a constant in place of the hash
     * would turn the detector permanently green: every stale build would match, for ever.
     */
    const source = readFileSync('scripts/build-stamp.mjs', 'utf8');
    expect(
      source,
      'the stamper no longer writes the fingerprint it computes, so the staleness check can never fail',
    ).toMatch(/fingerprint:\s*fingerprint\(\)/);
  });

  it('the fingerprint answers to content, not merely to a path list', () => {
    /*
     * A hash that ignores what it reads is a constant with extra steps. Proved on a directory
     * of this test's own making, so it asserts the property rather than the corpus.
     */
    const dir = mkdtempSync(join(tmpdir(), 'stamp-'));
    try {
      const file = join(dir, 'a.txt');
      writeFileSync(file, 'one');
      const before = fingerprint([dir]);
      writeFileSync(file, 'two');
      const after = fingerprint([dir]);
      expect(after, 'a changed byte did not change the fingerprint').not.toBe(before);
      writeFileSync(file, 'one');
      expect(fingerprint([dir]), 'the fingerprint is not stable for the same bytes').toBe(
        before,
      );
      writeFileSync(join(dir, 'b.txt'), 'one');
      expect(fingerprint([dir]), 'an added file did not change the fingerprint').not.toBe(
        before,
      );
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
