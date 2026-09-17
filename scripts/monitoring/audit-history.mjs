/**
 * Baseline schema and retention audit.
 *
 *   node scripts/monitoring/audit-history.mjs
 *   node scripts/monitoring/audit-history.mjs --json
 *
 * Deterministic and offline. It reads the committed baseline, validates it against the schema,
 * and checks the invariants that keep the file reviewable and bounded:
 *
 *   - it parses and matches the declared schema version;
 *   - every entry names a source that still exists;
 *   - no entry exceeds the retention limit;
 *   - every fingerprint carries the normalizer version that produced it;
 *   - the file is not growing without bound.
 *
 * Exit codes are the monitoring vocabulary: 0 clean, 1 findings, 3 corrupt state.
 * This belongs in the gate, unlike the live monitor, because none of it touches the network.
 */
import { statSync, existsSync } from 'node:fs';
import { register } from 'node:module';
import { pathToFileURL } from 'node:url';

register('./scripts/ts-resolve-hook.mjs', pathToFileURL('./'));

const { SOURCES } = await import(pathToFileURL('./src/content/sources.ts').href);
const { MONITORING_EXIT } = await import(pathToFileURL('./src/monitoring/types.ts').href);
const {
  BASELINE_SCHEMA_VERSION,
  HISTORY_LIMIT,
  emptyBaseline,
  orphanedEntries,
  validateBaseline,
} = await import(pathToFileURL('./src/monitoring/history.ts').href);
const { readBaseline, BASELINE_PATH } = await import('./store.mjs');

const asJson = process.argv.includes('--json');

/**
 * A ceiling on the committed file.
 *
 * Not arbitrary: one entry is roughly 450 bytes and the monitored corpus is about a hundred
 * sources, so a healthy file is around 50 KB. A megabyte means either the corpus grew tenfold
 * without anyone revisiting this number, or the file has started behaving like a log — which
 * is the failure mode the baseline design exists to avoid.
 */
const MAX_BYTES = 1024 * 1024;

let state;
try {
  state = readBaseline(validateBaseline, emptyBaseline, BASELINE_PATH);
} catch (error) {
  console.error(`✖ ${error.message}`);
  for (const problem of error.problems ?? [])
    console.error(`   ${problem.path}: ${problem.problem}`);
  process.exit(MONITORING_EXIT.corruptState);
}

const knownSourceIds = new Set(SOURCES.map((s) => s.id));
const orphans = orphanedEntries(state.baseline, knownSourceIds);
const entries = Object.values(state.baseline.entries);
const bytes = existsSync(BASELINE_PATH) ? statSync(BASELINE_PATH).size : 0;

const overRetention = entries
  .filter((e) => e.history.length > HISTORY_LIMIT)
  .map((e) => e.sourceId);
const unversioned = entries
  .filter((e) => e.fingerprint && !e.normalizerVersion)
  .map((e) => e.sourceId);
const normalizerVersions = [
  ...new Set(entries.map((e) => e.normalizerVersion).filter(Boolean)),
].sort();

const findings = [];
if (orphans.length > 0) {
  findings.push(
    `${orphans.length} entr${orphans.length === 1 ? 'y has' : 'ies have'} no source: ${orphans.join(', ')}`,
  );
}
if (overRetention.length > 0)
  findings.push(`history beyond the limit: ${overRetention.join(', ')}`);
if (unversioned.length > 0)
  findings.push(`fingerprint without a normalizer version: ${unversioned.join(', ')}`);
if (bytes > MAX_BYTES)
  findings.push(`the baseline is ${bytes} bytes, over the ${MAX_BYTES}-byte ceiling`);

const report = {
  schema: 'monitoring-history-audit/1',
  path: BASELINE_PATH,
  exists: state.exists,
  baselineSchema: state.baseline.schema,
  expectedSchema: BASELINE_SCHEMA_VERSION,
  updatedOn: state.baseline.updatedOn,
  entries: entries.length,
  withFingerprint: entries.filter((e) => e.fingerprint).length,
  withHistory: entries.filter((e) => e.history.length > 0).length,
  historyLimit: HISTORY_LIMIT,
  normalizerVersions,
  bytes,
  maxBytes: MAX_BYTES,
  orphaned: orphans,
  findings,
};

const text = asJson
  ? JSON.stringify(report, null, 2)
  : [
      `Baseline audit — ${BASELINE_PATH}`,
      state.exists ? '' : '  (no baseline file yet)',
      `  schema:      ${report.baselineSchema} (expected ${report.expectedSchema})`,
      `  entries:     ${report.entries}   with a fingerprint: ${report.withFingerprint}   with history: ${report.withHistory}`,
      `  normalizers: ${normalizerVersions.join(', ') || 'none'}`,
      `  size:        ${bytes} bytes of ${MAX_BYTES}`,
      findings.length === 0 ? '\n✓ The baseline is well-formed and within its limits.' : '',
      ...findings.map((f) => `✖ ${f}`),
    ]
      .filter(Boolean)
      .join('\n');

process.stdout.write(`${text}\n`, () =>
  process.exit(findings.length > 0 ? MONITORING_EXIT.findings : MONITORING_EXIT.ok),
);
