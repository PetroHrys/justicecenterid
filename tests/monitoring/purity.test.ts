import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { stripComments } from '../support/strip-comments';

/**
 * The pure layer stays pure.
 *
 * ---------------------------------------------------------------------------
 * WHY THIS IS WORTH A TEST OF ITS OWN
 * ---------------------------------------------------------------------------
 * Everything else in this suite depends on it. The monitoring tests assert exact outcomes for
 * exact inputs, and they can only do that because nothing under `src/monitoring/` reads a
 * clock, opens a socket or touches a disk. The day one function calls `Date.now()` for
 * convenience, a suite that passed for years starts failing on a date boundary for reasons
 * having nothing to do with the commit under test — and the response to that is almost always
 * to weaken the assertion rather than to restore the property.
 *
 * So the property is asserted directly, on the source, rather than hoped for.
 *
 * ---------------------------------------------------------------------------
 * THE ONE ALLOWED IMPURITY
 * ---------------------------------------------------------------------------
 * `node:crypto` for the digest. It is deterministic — the same bytes give the same hash
 * forever — which is the property these tests actually need. "Pure" here means *deterministic
 * and self-contained*, not *free of imports*.
 */

const PURE_DIR = 'src/monitoring';

const sourceFiles = readdirSync(PURE_DIR)
  .filter((f) => f.endsWith('.ts'))
  .map((f) => ({ name: f, text: readFileSync(join(PURE_DIR, f), 'utf8') }));

/**
 * Code with comments removed, so a guard cannot match the prose describing it.
 *
 * String literals are KEPT. An import specifier is a string, so removing them removed the only
 * place `node:fs` or `node:https` could ever appear - see tests/support/strip-comments.ts for
 * what that cost.
 */
const code = stripComments;

describe('src/monitoring is deterministic and self-contained', () => {
  it('has files to check, so the guard is not vacuously green', () => {
    expect(sourceFiles.length).toBeGreaterThanOrEqual(5);
  });

  it('the sanitiser removes comments and nothing else', () => {
    /*
     * The check that would have caught the defect this file was rewritten for. A guard whose
     * input has been silently truncated passes forever, and passes loudest on the file it has
     * stopped reading. So: every name the file exports must still be there afterwards.
     */
    for (const { name, text } of sourceFiles) {
      const stripped = code(text);
      const exported = [...text.matchAll(/export (?:async )?(?:function|const) (\w+)/g)].map(
        (m) => m[1]!,
      );
      expect(
        exported.length,
        `${name} exports nothing, so this proves nothing`,
      ).toBeGreaterThan(0);
      for (const symbol of exported) {
        expect(
          stripped.includes(symbol),
          `the sanitiser swallowed ${symbol} out of ${name}, so every guard below it is blind`,
        ).toBe(true);
      }
    }
  });

  it('reads no clock', () => {
    /*
     * Written so it cannot match itself: the patterns are built from fragments, and the search
     * runs over code with comments and string literals stripped. A guard whose own assertion
     * text satisfies it is not a guard.
     */
    const CLOCK = new RegExp(
      ['Date', '\\.', 'now\\(\\)'].join('') + '|new\\s+Date\\s*\\(\\s*\\)|performance\\.now',
    );
    for (const { name, text } of sourceFiles) {
      expect(CLOCK.test(code(text)), `${name} reads the clock`).toBe(false);
    }
  });

  it('opens no socket and starts no request', () => {
    const NETWORK = /\bfetch\s*\(|node:https?|node:net|node:dns|XMLHttpRequest|WebSocket/;
    for (const { name, text } of sourceFiles) {
      expect(NETWORK.test(code(text)), `${name} reaches the network`).toBe(false);
    }
  });

  it('touches no filesystem', () => {
    const DISK = /node:fs|readFileSync|writeFileSync|readdirSync|node:path|process\.cwd/;
    for (const { name, text } of sourceFiles) {
      expect(DISK.test(code(text)), `${name} touches the disk`).toBe(false);
    }
  });

  it('reads no environment and no argv', () => {
    const AMBIENT = /process\.env|process\.argv|process\.exit/;
    for (const { name, text } of sourceFiles) {
      expect(AMBIENT.test(code(text)), `${name} reads ambient state`).toBe(false);
    }
  });

  it('imports nothing outside the content layer, its own layer, and node:crypto', () => {
    const ALLOWED = /^(?:\.\/[a-z-]+|\.\.\/content\/[a-z-]+|node:crypto)$/;
    for (const { name, text } of sourceFiles) {
      for (const match of text.matchAll(/from '([^']+)'/g)) {
        expect(ALLOWED.test(match[1]!), `${name} imports ${match[1]}`).toBe(true);
      }
    }
  });

  it('takes the observation instant as a parameter, which is the whole determinism rule', () => {
    const observe = readFileSync(join(PURE_DIR, 'observe.ts'), 'utf8');
    expect(observe).toMatch(/observedAt:\s*string/);
    expect(
      /buildObservation\([\s\S]*?observedAt: string,\s*\): Observation/.test(observe),
      'buildObservation no longer receives the instant from its caller',
    ).toBe(true);
  });

  it('the one clock read in the system is in the runner shell, and is passed inward', () => {
    const runner = readFileSync('scripts/monitoring/run.mjs', 'utf8');
    const clockReads = [...runner.matchAll(/new Date\(\)/g)];
    /*
     * One for --as-of's default, one for a document's observation instant, and (Wave 159) one for
     * a statute edition's, whose requests also take the shell's clock for their shared deadline.
     * Nowhere else: the statute observer itself reads no time.
     */
    expect(clockReads.length).toBeLessThanOrEqual(3);
    expect(runner).toMatch(
      /observeStatute\(\s*address,\s*policy,\s*requestWithRetry,\s*new Date\(\)\.toISOString\(\),\s*Date\.now,?\s*\)/,
    );
    expect(readFileSync('scripts/monitoring/esbirka-observe.mjs', 'utf8')).not.toMatch(
      /Date\.now\(\)|new Date\(/,
    );
    /* Wave 133: the address is the resolved observation target, not always the citation. */
    expect(runner).toMatch(/buildObservation\(policy, address, result, new Date\(\)/);
  });
});
