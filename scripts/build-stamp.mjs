/**
 * Stamp the export with a fingerprint of the sources it was built from.
 *
 *   node scripts/build-stamp.mjs          # run automatically after next build
 *
 * ---------------------------------------------------------------------------
 * WHY
 * ---------------------------------------------------------------------------
 * A large part of the test suite reads `out/` and asserts things about the exported HTML.
 * `out/` is untracked and nothing regenerates it, so a stale build is indistinguishable from a
 * current one — the tests pass, and prove something about an artefact that no longer
 * corresponds to the source.
 *
 * That is not hypothetical. A mutation battery in Waves 56-60 rebuilt `out/` with an injected
 * `AggregateRating`, reverted the source, and left the poisoned build in place. The next full
 * run failed three output tests for a change that was no longer in the repository, and it could
 * as easily have passed a guard that should have failed.
 *
 * Timestamps cannot settle it: a source file restored seconds after a build is newer than the
 * build and entirely innocent. Content can. This writes a hash of every build input, and
 * tests/unit/build-freshness.test.ts recomputes it and refuses to trust a mismatch.
 */
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const OUT = 'out';
/** Everything the export is built from. Tests and docs change no byte of it. */
export const BUILD_INPUTS = ['src', 'data', 'next.config.ts', 'package.json'];

/** A stable hash of a file or directory tree: paths and contents, in sorted order. */
export function fingerprint(paths = BUILD_INPUTS) {
  const hash = createHash('sha256');
  const walk = (path) => {
    if (!existsSync(path)) return;
    const stat = statSync(path);
    if (!stat.isDirectory()) {
      hash.update(path);
      hash.update(readFileSync(path));
      return;
    }
    for (const entry of readdirSync(path).sort()) {
      if (entry === 'node_modules' || entry.startsWith('.')) continue;
      walk(join(path, entry));
    }
  };
  for (const path of [...paths].sort()) walk(path);
  return hash.digest('hex');
}

if (import.meta.url === `file://${process.argv[1]}`) {
  if (!existsSync(OUT)) {
    process.stderr.write('✖ out/ is absent — nothing to stamp\n');
    process.exit(2);
  }
  const stamp = { inputs: BUILD_INPUTS, fingerprint: fingerprint() };
  writeFileSync(join(OUT, '.build-stamp.json'), `${JSON.stringify(stamp, null, 2)}\n`);
  process.stdout.write(`Stamped out/ with ${stamp.fingerprint.slice(0, 12)}\n`);
}
