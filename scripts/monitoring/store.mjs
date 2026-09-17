/**
 * The persistence layer: reading and writing the accepted baseline, safely.
 *
 * ---------------------------------------------------------------------------
 * THE ONE THING THIS FILE EXISTS TO PREVENT
 * ---------------------------------------------------------------------------
 * A half-written baseline. `writeFileSync` truncates the target and then streams into it, so an
 * interrupted write — a full disk, a cancelled CI job, a laptop lid — leaves a file that is
 * neither the old state nor the new one. And because a corrupt baseline is indistinguishable
 * from a first run to anything that tolerates it, the failure is silent: every source reports
 * `first-observation`, every change in flight is forgotten, and the report says "nothing to
 * see" with total confidence.
 *
 * So: write to a temporary file in the SAME directory, fsync it, then rename over the target.
 * Rename within a filesystem is atomic, so a reader sees either the whole old file or the whole
 * new one and never a fragment. Same directory matters — a rename across filesystems is a copy.
 *
 * And on the read side: a file that fails validation is an ERROR, never an empty baseline.
 */
import {
  closeSync,
  existsSync,
  fsyncSync,
  mkdirSync,
  openSync,
  readFileSync,
  renameSync,
  unlinkSync,
  writeSync,
} from 'node:fs';
import { dirname, join } from 'node:path';

export const BASELINE_PATH = join('data', 'monitoring', 'baseline.json');

export class BaselineError extends Error {
  constructor(message, problems = []) {
    super(message);
    this.name = 'BaselineError';
    this.problems = problems;
  }
}

/**
 * Read and validate the baseline.
 *
 * A missing file is not an error — it is a first run, and the caller is told so explicitly
 * rather than by being handed something that looks like data.
 */
export function readBaseline(validate, emptyBaseline, path = BASELINE_PATH) {
  if (!existsSync(path)) return { exists: false, baseline: emptyBaseline('1970-01-01') };

  let text;
  try {
    text = readFileSync(path, 'utf8');
  } catch (error) {
    throw new BaselineError(`baseline could not be read: ${error?.code ?? 'unknown'}`);
  }

  let parsed;
  try {
    parsed = JSON.parse(text);
  } catch {
    /*
     * Deliberately NOT recovered from. A truncated baseline is the exact shape an interrupted
     * write leaves behind, and quietly starting over would discard every change in flight.
     */
    throw new BaselineError('baseline is not valid JSON — it is corrupt, not empty');
  }

  const problems = validate(parsed);
  if (problems.length > 0) {
    throw new BaselineError('baseline failed schema validation', problems);
  }
  return { exists: true, baseline: parsed };
}

/** Write the baseline atomically. Returns the path written. */
export function writeBaseline(baseline, path = BASELINE_PATH) {
  const directory = dirname(path);
  mkdirSync(directory, { recursive: true });

  /* Deterministic formatting, so a diff shows what changed rather than how it was serialised. */
  const body = `${JSON.stringify(baseline, sortedKeys, 2)}\n`;
  const temporary = join(directory, `.baseline.${process.pid}.tmp`);

  let handle;
  try {
    handle = openSync(temporary, 'wx');
    writeSync(handle, body);
    fsyncSync(handle);
  } finally {
    if (handle !== undefined) closeSync(handle);
  }

  try {
    renameSync(temporary, path);
  } catch (error) {
    try {
      unlinkSync(temporary);
    } catch {
      /* The temporary file is already gone, or cannot be removed; the rename error is the one
         worth reporting. */
    }
    throw new BaselineError(`baseline could not be replaced: ${error?.code ?? 'unknown'}`);
  }
  return path;
}

/**
 * Stable key order.
 *
 * Without it, two runs producing identical data can produce different bytes, and a reviewer
 * reading the diff cannot tell a reordering from a change. The baseline is a reviewed artefact;
 * its diff has to be readable.
 */
function sortedKeys(_key, value) {
  if (value && typeof value === 'object' && !Array.isArray(value)) {
    return Object.fromEntries(Object.entries(value).sort(([a], [b]) => a.localeCompare(b)));
  }
  return value;
}
