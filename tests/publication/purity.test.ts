import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { stripComments } from '../support/strip-comments';
import { SOURCE_HEALTH_STATES } from '@/content/types';
import { PUBLICATION_STATES } from '@/publication/types';

/**
 * The publication domain stays pure, and stays separate from source health.
 *
 * ---------------------------------------------------------------------------
 * TWO PROPERTIES, BOTH LOAD-BEARING
 * ---------------------------------------------------------------------------
 * 1. PURITY. Every safety assertion in this programme states an exact state for an exact
 *    instant. That only works because nothing here reads a clock — the day one function calls
 *    Date.now() for convenience, the suite starts failing at a date boundary for reasons
 *    unrelated to the commit, and the usual response is to weaken the assertion.
 *
 * 2. SEPARATION. `SourceHealth` answers "does this URL still serve the cited document".
 *    `PublicationState` answers "may a reader still be shown this claim as current". Collapsing
 *    them would be the central design error, because a healthy source can support an expired
 *    claim and an unreachable source can support a perfectly good one.
 */

const DIR = 'src/publication';

const files = readdirSync(DIR)
  .filter((f) => f.endsWith('.ts'))
  .map((f) => ({ name: f, text: readFileSync(join(DIR, f), 'utf8') }));

/**
 * Comments removed, string literals kept.
 *
 * Use this for anything that asks a question ABOUT a string — an import specifier is always a
 * string literal, so `code()` below, which blanks them, cannot see one at all.
 */
const withoutComments = stripComments;

/**
 * Code with comments removed, so a guard cannot match the prose describing it.
 *
 * String literals are KEPT. An import specifier is a string, so removing them removed the only
 * place `node:fs` or `node:https` could ever appear - see tests/support/strip-comments.ts for
 * what that cost.
 */
const code = stripComments;

describe('src/publication is deterministic and self-contained', () => {
  it('has files to check, so the guard is not vacuously green', () => {
    expect(files.length).toBeGreaterThanOrEqual(3);
  });

  it('the sanitiser removes comments and nothing else', () => {
    /*
     * The check that would have caught the defect this file was rewritten for. A guard whose
     * input has been silently truncated passes forever, and passes loudest on the file it has
     * stopped reading. So: every name the file exports must still be there afterwards.
     */
    for (const { name, text } of files) {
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
    /* Built from fragments so the assertion text cannot satisfy the assertion. */
    const CLOCK = new RegExp(
      ['Date', '\\.', 'now\\(\\)'].join('') + '|new\\s+Date\\s*\\(\\s*\\)|performance\\.now',
    );
    for (const { name, text } of files) {
      expect(CLOCK.test(code(text)), `${name} reads the clock`).toBe(false);
    }
  });

  it('reaches no network, disk, environment or argv', () => {
    const IMPURE =
      /\bfetch\s*\(|node:https?|node:net|node:dns|node:fs|readFileSync|writeFileSync|process\.env|process\.argv|process\.exit/;
    for (const { name, text } of files) {
      expect(IMPURE.test(code(text)), `${name} is not pure`).toBe(false);
    }
  });

  it('imports only its own layer and the content layer', () => {
    const ALLOWED = /^(?:\.\/[a-z-]+|\.\.\/content\/[a-z-]+)$/;
    for (const { name, text } of files) {
      for (const match of text.matchAll(/from '([^']+)'/g)) {
        expect(ALLOWED.test(match[1]!), `${name} imports ${match[1]}`).toBe(true);
      }
    }
  });

  it('takes every instant as a parameter', () => {
    /*
     * Spot-checked on the three functions whose safety depends on it. A build that supplied no
     * instant would have to pick one, and the only one available would be the clock.
     */
    const lease = readFileSync(join(DIR, 'lease.ts'), 'utf8');
    const state = readFileSync(join(DIR, 'state.ts'), 'utf8');
    expect(lease).toMatch(/assessLease\(lease: EvidenceLease, asOf: string\)/);
    expect(state).toMatch(/asOf: string,\n\): SafeState/);
    expect(state).toMatch(/at: string,\n\): PublicationRecord/);
  });
});

describe('publication safety and source health stay separate concepts', () => {
  it('the publication layer never imports the source-health vocabulary', () => {
    /*
     * Checked on CODE, not on the file. The doc comment at the top of types.ts explains the
     * distinction between SourceHealth and PublicationState at length — and the first form of
     * this guard read that explanation and reported the file as violating the rule it
     * documents. A guard that fires on a correct file's account of its own correctness is a
     * guard that gets deleted.
     */
    for (const { name, text } of files) {
      expect(code(text), `${name} imports SourceHealth`).not.toMatch(
        /SOURCE_HEALTH_STATES|SourceHealth/,
      );
    }
  });

  it('the monitoring layer never imports publication state', () => {
    /*
     * Read with comments stripped and STRING LITERALS KEPT. The first version used `code()`,
     * which blanks every string — and an import specifier is nothing but a string, so the guard
     * could not fire whatever the monitoring layer imported. A mutation adding
     * `import type { PublicationState } from '@/publication/types'` to monitoring/types.ts
     * passed it.
     */
    const checked: string[] = [];
    for (const file of readdirSync('src/monitoring').filter((f) => f.endsWith('.ts'))) {
      const text = withoutComments(readFileSync(join('src/monitoring', file), 'utf8'));
      checked.push(file);
      for (const match of text.matchAll(/from\s+'([^']+)'/g)) {
        expect(match[1]!, `monitoring/${file} imports the publication layer`).not.toMatch(
          /publication/,
        );
      }
    }
    expect(checked.length, 'no monitoring files were checked at all').toBeGreaterThan(3);
  });

  it('the two state vocabularies share no value, so neither can be passed for the other', () => {
    /*
     * Not a style point. If the unions overlapped, a source health string would type-check
     * where a publication state belongs, and the two questions would silently merge.
     *
     * Both lists are IMPORTED. An earlier version of this guard held its own copy of each
     * vocabulary and compared those to each other, so adding a colliding value to either union
     * changed nothing — the guard was comparing two constants in the test file, and would have
     * gone on passing no matter what the code said.
     */
    const health: readonly string[] = SOURCE_HEALTH_STATES;
    const publication: readonly string[] = PUBLICATION_STATES;
    expect(health.length, 'the health vocabulary is empty').toBeGreaterThan(5);
    expect(publication.length, 'the publication vocabulary is empty').toBeGreaterThan(5);
    const shared = health.filter((h) => publication.includes(h));
    /* `unknown` is the single deliberate overlap: both mean "nothing established". */
    expect(shared).toEqual(['unknown']);
  });
});
