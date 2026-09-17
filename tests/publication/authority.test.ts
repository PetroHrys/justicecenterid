import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * The asymmetry, asserted where it can actually be broken.
 *
 * ---------------------------------------------------------------------------
 * AUTOMATION MAY REVOKE. AUTOMATION MAY NEVER GRANT.
 * ---------------------------------------------------------------------------
 * The domain tests prove the rule in TypeScript. This file proves it in the things a determined
 * or careless change would actually touch: the generator script, the workflow, the two data
 * files, and the schema that decides what a manifest may say.
 *
 * Four independent locks, any one of which would stop an automated grant:
 *
 *   1. SCHEMA   — `state` accepts two values and both reduce trust.
 *   2. RUNTIME  — `applyEvent` refuses an acceptance whose actor is not an editor.
 *   3. FILE     — the generator writes one path and never the accepted baseline.
 *   4. WORKFLOW — the publisher stages one literal path and never passes `--accept`.
 */

const GENERATOR = 'scripts/publication/generate-manifest.mjs';
const WORKFLOWS = '.github/workflows';

/**
 * Source with comments removed, so a guard cannot read its own prose.
 *
 * String literals are kept: several checks below are ABOUT a literal — `event.actor !== 'editor'`
 * is the runtime lock, and stripping it would make the guard pass on code that no longer had it.
 * An earlier version stripped strings and did exactly that.
 */
function code(text: string): string {
  return text.replace(/\/\*[\s\S]*?\*\//g, ' ').replace(/\/\/[^\n]*/g, ' ');
}

/** YAML with full-line and trailing comments removed. */
function yaml(text: string): string {
  return text
    .split('\n')
    .map((line) => (/^\s*#/.test(line) ? '' : line.replace(/\s+#.*$/, '')))
    .join('\n');
}

describe('lock 1 — the schema cannot express a grant', () => {
  it('the manifest state union admits only states that reduce trust', () => {
    const manifest = readFileSync('src/publication/manifest.ts', 'utf8');
    expect(manifest).toMatch(/Extract<PublicationState, 'awaiting-review' \| 'unavailable'>/);
    /* And the verifier refuses anything else at runtime, not just at compile time. */
    expect(manifest).toMatch(/which automation may not set/);
  });

  it('the generator emits no state but the two that reduce trust', () => {
    const states = [...readFileSync(GENERATOR, 'utf8').matchAll(/state:\s*'([a-z-]+)'/g)].map(
      (m) => m[1]!,
    );
    expect(states.length, 'the generator sets no state at all').toBeGreaterThan(0);
    for (const state of states) {
      expect(['awaiting-review', 'unavailable'], `the generator emits ${state}`).toContain(
        state,
      );
    }
  });
});

describe('lock 2 — the runtime refuses a forged acceptance', () => {
  it('applyEvent checks the actor rather than trusting the type', () => {
    const state = code(readFileSync('src/publication/state.ts', 'utf8'));
    expect(state, 'the actor check is gone').toMatch(/event\.actor !== 'editor'/);
  });
});

describe('lock 3 — the generator writes one file, and never the baseline', () => {
  it('never references the accepted baseline', () => {
    expect(code(readFileSync(GENERATOR, 'utf8'))).not.toMatch(/baseline/);
  });

  it('the build shell reads the baseline but never writes it', () => {
    const shell = code(readFileSync('src/lib/publication.ts', 'utf8'));
    expect(shell, 'the build shell no longer reads the accepted evidence').toMatch(/baseline/);
    expect(shell, 'the build shell writes').not.toMatch(
      /writeFileSync|openSync|renameSync|appendFileSync/,
    );
  });

  it('writes only under data/publication', () => {
    const generator = readFileSync(GENERATOR, 'utf8');
    const targets = [...generator.matchAll(/join\('data', '([a-z-]+)'/g)].map((m) => m[1]!);
    expect(targets.length).toBeGreaterThan(0);
    for (const target of targets) expect(target).toBe('publication');
  });

  it('writes atomically, so a build never reads half a revocation list', () => {
    const generator = readFileSync(GENERATOR, 'utf8');
    const write = generator.indexOf('writeSync(');
    const sync = generator.indexOf('fsyncSync(');
    const rename = generator.indexOf('renameSync(');
    expect(write).toBeGreaterThan(-1);
    expect(sync, 'no fsync before rename').toBeGreaterThan(write);
    expect(rename, 'no rename after fsync').toBeGreaterThan(sync);
    expect(generator, 'the temporary file is not in the target directory').toMatch(
      /join\(directory, `\.revocations\./,
    );
    /*
     * And the target itself is never opened for writing. Without this the ordering check above
     * passes on a generator that truncates the live manifest in place and writes into it — the
     * calls are all still there, in the right order, doing the unsafe thing.
     */
    expect(generator, 'the target is opened directly instead of a temporary').not.toMatch(
      /openSync\(\s*outPath/,
    );
  });
});

describe('lock 4 — the workflow stages one path and grants nothing', () => {
  const workflows = readdirSync(WORKFLOWS)
    .filter((f) => f.endsWith('.yml'))
    .map((f) => ({ name: f, text: readFileSync(join(WORKFLOWS, f), 'utf8') }));

  /*
   * Read with comments stripped. Both workflows EXPLAIN these rules in their headers — one says
   * "No --accept. Ever.", the other names the baseline as the file it must not touch — and the
   * first version of these guards read those sentences and reported the files as violating the
   * rules they document.
   */
  it('no workflow passes --accept', () => {
    for (const { name, text } of workflows) {
      expect(yaml(text), `${name} accepts evidence`).not.toMatch(/--accept/);
    }
  });

  it('no workflow writes the accepted baseline', () => {
    for (const { name, text } of workflows) {
      expect(yaml(text), `${name} touches the baseline`).not.toMatch(
        /data\/monitoring\/baseline\.json/,
      );
    }
  });

  it('the publisher stages exactly the manifest, by literal path', () => {
    const publisher = workflows.find((w) => w.name === 'publication-safety.yml')!;
    const adds = [...publisher.text.matchAll(/git add\s+(\S+)/g)].map((m) => m[1]!);
    expect(adds).toEqual(['data/publication/revocations.json']);
  });
});

describe('the two data files have different owners, and it shows', () => {
  it('the accepted baseline is written only by the monitoring runner', () => {
    /*
     * `--accept` is a person's command. The runner is the only writer, and no workflow invokes
     * it with that flag.
     */
    const writers: string[] = [];
    const walk = (dir: string) => {
      for (const entry of readdirSync(dir, { withFileTypes: true })) {
        const path = join(dir, entry.name);
        if (entry.isDirectory()) walk(path);
        else if (/\.(mjs|ts|tsx)$/.test(entry.name)) {
          const text = code(readFileSync(path, 'utf8'));
          if (/writeBaseline\s*\(/.test(text)) writers.push(path);
        }
      }
    };
    walk('scripts');
    walk('src');
    expect(writers.sort()).toEqual(
      ['scripts/monitoring/run.mjs', 'scripts/monitoring/store.mjs'].sort(),
    );
  });

  it('the revocation manifest is written only by the generator', () => {
    const writers: string[] = [];
    const walk = (dir: string) => {
      for (const entry of readdirSync(dir, { withFileTypes: true })) {
        const path = join(dir, entry.name);
        if (entry.isDirectory()) walk(path);
        else if (/\.(mjs|ts|tsx)$/.test(entry.name)) {
          if (/revocations\.json/.test(readFileSync(path, 'utf8'))) writers.push(path);
        }
      }
    };
    walk('scripts');
    walk('src');
    /*
     * The audit and the build shell READ it. Two files write: the generator, which is the
     * production path, and the rehearsal, which writes deliberate fixtures and restores any
     * real manifest afterwards. Both are named, so a third writer appearing is a failure.
     */
    const writing = writers
      .filter((p) => /openSync|writeSync|writeFileSync/.test(readFileSync(p, 'utf8')))
      .sort();
    expect(writing).toEqual([
      'scripts/publication/generate-manifest.mjs',
      'scripts/publication/rehearse.mjs',
    ]);
  });
});
