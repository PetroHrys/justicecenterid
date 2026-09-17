import {
  chmodSync,
  existsSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { BaselineError, readBaseline, writeBaseline } from '../../scripts/monitoring/store.mjs';
import {
  BASELINE_SCHEMA_VERSION,
  acceptObservation,
  emptyBaseline,
  validateBaseline,
} from '@/monitoring/history';
import type { Observation } from '@/monitoring/types';

/**
 * The persistence layer, against a real filesystem.
 *
 * ---------------------------------------------------------------------------
 * A CORRUPT BASELINE IS INDISTINGUISHABLE FROM A FIRST RUN
 * ---------------------------------------------------------------------------
 * That sentence is the whole reason this file exists. If a truncated or unparseable baseline
 * were tolerated and treated as empty, every source would report `first-observation`, every
 * change in flight would be forgotten, and the run would report "nothing to see" with complete
 * confidence. The failure would be silent and total.
 *
 * So corruption is an ERROR with a non-zero exit code, and the tests below drive every shape of
 * it: truncated JSON, wrong schema, a fingerprint that is not a digest, history past its limit.
 */

const observation = (over: Partial<Observation> = {}): Observation => ({
  sourceId: 'src-a',
  requestedUrl: 'https://example.gov/doc',
  observedAt: '2026-09-17T09:00:00.000Z',
  outcome: 'content-observed',
  contentType: 'text/html',
  fingerprint: 'a'.repeat(64),
  normalizerVersion: 'html-text-1',
  ...over,
});

let dir = '';
const path = () => join(dir, 'baseline.json');

beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), 'jcid-monitor-'));
});

afterEach(() => {
  try {
    chmodSync(dir, 0o755);
  } catch {
    /* already writable */
  }
  rmSync(dir, { recursive: true, force: true });
});

describe('reading', () => {
  it('reports a missing file as a first run rather than as data', () => {
    const result = readBaseline(validateBaseline, emptyBaseline, path());
    expect(result.exists).toBe(false);
    expect(Object.keys(result.baseline.entries)).toEqual([]);
  });

  it('throws on truncated JSON instead of quietly starting over', () => {
    /*
     * Exactly the shape an interrupted write leaves behind. Recovering from it by starting
     * fresh would discard every change in flight and look completely healthy.
     */
    writeFileSync(path(), '{"schema":1,"updatedOn":"2026-09-17","entr');
    expect(() => readBaseline(validateBaseline, emptyBaseline, path())).toThrow(BaselineError);
    try {
      readBaseline(validateBaseline, emptyBaseline, path());
    } catch (error) {
      expect((error as Error).message).toMatch(/corrupt, not empty/);
    }
  });

  it('throws on a schema version it does not know', () => {
    writeFileSync(path(), JSON.stringify({ schema: 99, updatedOn: '2026-09-17', entries: {} }));
    try {
      readBaseline(validateBaseline, emptyBaseline, path());
      expect.unreachable('a future schema must not be read as if it were this one');
    } catch (error) {
      expect((error as BaselineError).problems.some((p) => p.path === '.schema')).toBe(true);
    }
  });

  it('throws on a malformed entry rather than importing it', () => {
    writeFileSync(
      path(),
      JSON.stringify({
        schema: BASELINE_SCHEMA_VERSION,
        updatedOn: '2026-09-17',
        entries: { 'src-a': { sourceId: 'src-a', url: 'x', fingerprint: 'not-a-digest' } },
      }),
    );
    expect(() => readBaseline(validateBaseline, emptyBaseline, path())).toThrow(BaselineError);
  });

  it('reads back exactly what was written', () => {
    const written = acceptObservation(emptyBaseline('2026-09-17'), observation(), '2026-09-17');
    writeBaseline(written, path());
    const { exists, baseline } = readBaseline(validateBaseline, emptyBaseline, path());
    expect(exists).toBe(true);
    expect(baseline.entries['src-a']!.fingerprint).toBe('a'.repeat(64));
  });
});

describe('writing is atomic', () => {
  it('leaves no temporary file behind on success', () => {
    writeBaseline(emptyBaseline('2026-09-17'), path());
    expect(readdirSync(dir).filter((f) => f.includes('tmp'))).toEqual([]);
  });

  it('does not destroy the previous file when the write cannot complete', () => {
    /*
     * The failure this design exists for. writeFileSync truncates its target and then streams
     * into it, so an interrupted write leaves a file that is neither the old state nor the new
     * one. Writing to a temporary and renaming means a reader sees one whole file or the other.
     */
    const good = acceptObservation(emptyBaseline('2026-09-17'), observation(), '2026-09-17');
    writeBaseline(good, path());
    const before = readFileSync(path(), 'utf8');

    chmodSync(dir, 0o555); // no new files may be created in the directory
    let threw = false;
    try {
      writeBaseline(
        acceptObservation(good, observation({ fingerprint: 'b'.repeat(64) }), '2026-09-18'),
        path(),
      );
    } catch {
      threw = true;
    }
    chmodSync(dir, 0o755);

    expect(threw, 'a write that cannot create its temporary file must fail loudly').toBe(true);
    expect(readFileSync(path(), 'utf8'), 'the previous good state was destroyed').toBe(before);
    expect(() => readBaseline(validateBaseline, emptyBaseline, path())).not.toThrow();
  });

  it('writes the temporary file in the same directory, so the rename is atomic', () => {
    /*
     * A rename across filesystems is a copy, and a copy is not atomic. Asserted on the source
     * rather than on behaviour, because the failure only shows on a machine where the temp
     * directory happens to be a different mount.
     */
    const source = readFileSync('scripts/monitoring/store.mjs', 'utf8');
    expect(source).toMatch(/join\(directory, `\.baseline\./);
    expect(source).not.toMatch(/tmpdir\(\)/);
  });

  it('fsyncs before renaming, so a crash cannot leave an empty file in place', () => {
    /*
     * Scoped to the function body. The first version searched the whole file and matched the
     * IMPORT line, where the names happen to be in alphabetical rather than execution order —
     * a guard that read its own import list and called it an ordering proof.
     */
    const source = readFileSync('scripts/monitoring/store.mjs', 'utf8');
    const body = source.slice(source.indexOf('export function writeBaseline'));
    const write = body.indexOf('writeSync(');
    const sync = body.indexOf('fsyncSync(');
    const rename = body.indexOf('renameSync(');
    expect(write, 'the body no longer writes').toBeGreaterThan(-1);
    expect(sync, 'the body no longer fsyncs after writing').toBeGreaterThan(write);
    expect(rename, 'the body no longer renames after fsyncing').toBeGreaterThan(sync);
  });

  it('serialises deterministically, so a diff shows a change and not a reordering', () => {
    const one = acceptObservation(emptyBaseline('2026-09-17'), observation(), '2026-09-17');
    const two = acceptObservation(
      emptyBaseline('2026-09-17'),
      observation({ sourceId: 'src-b' }),
      '2026-09-17',
    );
    const merged = { ...one, entries: { ...two.entries, ...one.entries } };
    const reversed = { ...one, entries: { ...one.entries, ...two.entries } };
    writeBaseline(merged, join(dir, 'a.json'));
    writeBaseline(reversed, join(dir, 'b.json'));
    expect(readFileSync(join(dir, 'a.json'), 'utf8')).toBe(
      readFileSync(join(dir, 'b.json'), 'utf8'),
    );
  });

  it('ends the file with a newline, so it is a well-behaved text file', () => {
    writeBaseline(emptyBaseline('2026-09-17'), path());
    expect(readFileSync(path(), 'utf8').endsWith('\n')).toBe(true);
  });
});

describe('recovery after a partial failure', () => {
  it('a stale temporary file does not block the next write', () => {
    writeFileSync(join(dir, `.baseline.999999.tmp`), 'left behind by a killed run');
    expect(() => writeBaseline(emptyBaseline('2026-09-17'), path())).not.toThrow();
    expect(existsSync(path())).toBe(true);
  });

  it('a run interrupted before the rename leaves the old state readable', () => {
    const good = acceptObservation(emptyBaseline('2026-09-17'), observation(), '2026-09-17');
    writeBaseline(good, path());
    writeFileSync(join(dir, `.baseline.${process.pid}.tmp`), '{"partial":');
    const { baseline } = readBaseline(validateBaseline, emptyBaseline, path());
    expect(baseline.entries['src-a']!.fingerprint).toBe('a'.repeat(64));
  });
});
