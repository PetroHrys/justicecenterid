/**
 * Source monitoring — the runner.
 *
 *   node scripts/monitoring/run.mjs --plan                  # what would be observed, no network
 *   node scripts/monitoring/run.mjs --due --as-of=2026-09-17
 *   node scripts/monitoring/run.mjs --source=ie-garda-about-us
 *   node scripts/monitoring/run.mjs --all --limit=20
 *   node scripts/monitoring/run.mjs --fixtures=tests/fixtures/monitoring   # offline
 *   node scripts/monitoring/run.mjs --due --json
 *
 * ---------------------------------------------------------------------------
 * EXIT CODES
 * ---------------------------------------------------------------------------
 *   0  the run completed. Source-level problems are DATA and are reported, not thrown.
 *   1  the run completed and --fail-on matched. Off by default, deliberately.
 *   2  bad arguments.
 *   3  stored state is unreadable or fails its schema. Structural, and loud.
 *   4  the runner itself went wrong.
 *
 * The default of 0-on-findings is the single most important decision in this file. A scheduled
 * job that goes red because a publisher had a bad night teaches everyone to ignore it, and then
 * it is not a monitor, it is a decoration. A publisher outage is a finding; a broken comparator
 * is a failure; only the second colours the run.
 */
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { register } from 'node:module';
import { pathToFileURL } from 'node:url';

register('./scripts/ts-resolve-hook.mjs', pathToFileURL('./'));

const { SOURCES } = await import(pathToFileURL('./src/content/sources.ts').href);
const { reviewPriority } = await import(pathToFileURL('./src/content/freshness.ts').href);
const { monitoringPlan, monitoredSources, LIMITS } = await import(
  pathToFileURL('./src/monitoring/policy.ts').href
);
const { buildObservation } = await import(pathToFileURL('./src/monitoring/observe.ts').href);
const { OUTCOME_SEVERITY, MONITORING_EXIT } = await import(
  pathToFileURL('./src/monitoring/types.ts').href
);
const { assessUrl, assessRedirect, assessAddress } = await import(
  pathToFileURL('./src/monitoring/url-safety.ts').href
);
const { observeUrl } = await import('./fetch.mjs');

const args = process.argv.slice(2);
const flag = (name) => args.includes(`--${name}`);
const option = (name) => args.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3);

/**
 * Write a report and exit only once it has actually left the process.
 *
 * `console.log` to a PIPE is asynchronous in Node, and `process.exit()` tears the process down
 * without draining it — so a large `--json` report piped to another process is cut off at the
 * 64 KiB pipe buffer, silently, producing invalid JSON. It survives a shell redirect to a file
 * only because writes to files are synchronous, which is why every run during development
 * looked correct. A mutation test produced the truncation and is the reason this exists.
 */
function emit(text, code) {
  process.stdout.write(text.endsWith('\n') ? text : `${text}\n`, () => process.exit(code));
}

function usage(message) {
  console.error(`✖ ${message}`);
  console.error('   see the header of scripts/monitoring/run.mjs for the accepted flags');
  process.exit(MONITORING_EXIT.usage);
}

const asOf = option('as-of') ?? new Date().toISOString().slice(0, 10);
if (!/^\d{4}-\d{2}-\d{2}$/.test(asOf)) usage(`--as-of must be YYYY-MM-DD, got "${asOf}"`);

const asJson = flag('json');
const planOnly = flag('plan');
const dryRun = flag('dry-run');
const fixtureDir = option('fixtures');
const failOn = option('fail-on') ?? 'never';
if (!['never', 'attention', 'any-finding'].includes(failOn)) {
  usage(`--fail-on must be never, attention or any-finding, got "${failOn}"`);
}

const limit = option('limit') ? Number(option('limit')) : LIMITS.maxSourcesPerRun;
if (!Number.isInteger(limit) || limit < 1 || limit > LIMITS.maxSourcesPerRun) {
  usage(`--limit must be an integer between 1 and ${LIMITS.maxSourcesPerRun}`);
}
const concurrency = option('concurrency') ? Number(option('concurrency')) : LIMITS.concurrency;
if (!Number.isInteger(concurrency) || concurrency < 1 || concurrency > 8) {
  usage('--concurrency must be an integer between 1 and 8');
}

/* -------------------------------------------------------------------------- */
/* Fixture transport — the offline path                                        */
/* -------------------------------------------------------------------------- */
/*
 * A fixture is a canned TransportResult on disk. It exists so the full state machine can be
 * exercised end to end with no network at all: every outcome, including the ones that are hard
 * to provoke against a real publisher (a decompression bomb, a rebinding redirect, a bot
 * challenge) is reachable, and the run is reproducible byte for byte.
 */
function fixtureTransport(dir) {
  if (!existsSync(dir)) {
    console.error(`✖ fixture directory not found: ${dir}`);
    process.exit(MONITORING_EXIT.usage);
  }
  const byId = new Map();
  for (const name of readdirSync(dir)) {
    if (!name.endsWith('.json')) continue;
    let parsed;
    try {
      parsed = JSON.parse(readFileSync(join(dir, name), 'utf8'));
    } catch {
      console.error(`✖ fixture is not valid JSON: ${name}`);
      process.exit(MONITORING_EXIT.corruptState);
    }
    byId.set(parsed.sourceId ?? name.replace(/\.json$/, ''), parsed.transport ?? parsed);
  }
  /*
   * A source with no fixture is NOT observed. The first version returned a canned connection
   * failure for anything missing, which made `--all` report 195 healthy sources as unreachable
   * — an invented outcome, which is the precise fabrication this programme forbids. Absence of
   * a fixture is absence of evidence.
   */
  return { has: (id) => byId.has(id), get: async (_url, policy) => byId.get(policy.sourceId) };
}

const fixtures = fixtureDir ? fixtureTransport(fixtureDir) : undefined;
const transport = fixtures
  ? fixtures.get
  : (url, policy) => observeUrl(url, policy, { assessUrl, assessRedirect, assessAddress });

/* -------------------------------------------------------------------------- */
/* Selection                                                                   */
/* -------------------------------------------------------------------------- */

const selected = option('source');
const scope = selected ? 'selected' : flag('all') ? 'all' : flag('due') ? 'due' : 'classified';

let candidates;
if (selected) {
  const ids = selected
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  const unknown = ids.filter((id) => !SOURCES.some((s) => s.id === id));
  if (unknown.length > 0) usage(`unknown source id(s): ${unknown.join(', ')}`);
  candidates = SOURCES.filter((s) => ids.includes(s.id));
} else if (flag('all')) {
  candidates = SOURCES.filter((s) => s.url);
} else if (flag('due')) {
  candidates = monitoredSources(SOURCES).filter(
    (s) => reviewPriority(s, asOf).tier !== 'scheduled',
  );
} else {
  candidates = monitoredSources(SOURCES);
}

const plan = monitoringPlan(candidates);
const skipped = plan.filter((entry) => !entry.policy.eligible);
const eligible = plan.filter((entry) => entry.policy.eligible);
/*
 * In fixture mode the run is exactly the fixtures, so an offline audit is reproducible and
 * says nothing about sources it has no evidence for.
 */
const withoutFixture = fixtureDir ? eligible.filter((e) => !fixtures.has(e.source.id)) : [];
const observable = (
  fixtureDir ? eligible.filter((e) => fixtures.has(e.source.id)) : eligible
).slice(0, limit);

if (planOnly || dryRun) {
  const report = {
    asOf,
    scope,
    mode: planOnly ? 'plan' : 'dry-run',
    limits: LIMITS,
    candidates: plan.length,
    wouldObserve: observable.length,
    notEligible: skipped.length,
    byMode: plan.reduce((acc, e) => {
      acc[e.policy.mode] = (acc[e.policy.mode] ?? 0) + 1;
      return acc;
    }, {}),
    limitations: skipped.map((e) => ({
      sourceId: e.source.id,
      limitation: e.policy.limitation,
    })),
  };
  const lines = [];
  if (asJson) lines.push(JSON.stringify(report, null, 2));
  else {
    lines.push(`Plan (${scope}) as of ${asOf}`);
    lines.push(`  candidates:   ${report.candidates}`);
    lines.push(`  observable:   ${report.wouldObserve}`);
    lines.push(`  not eligible: ${report.notEligible}`);
    for (const [mode, n] of Object.entries(report.byMode)) lines.push(`    ${mode}: ${n}`);
    lines.push('', 'No request was made.');
  }
  emit(lines.join('\n'), MONITORING_EXIT.ok);
}

/* -------------------------------------------------------------------------- */
/* Run                                                                         */
/* -------------------------------------------------------------------------- */

const RETRYABLE = new Set(['timeout', 'connection']);

async function observeOne(entry) {
  const { source, policy } = entry;
  let result = await transport(source.url, policy);
  if (!fixtureDir && result.failure && RETRYABLE.has(result.failure)) {
    for (let attempt = 0; attempt < LIMITS.maxRetries; attempt += 1) {
      await new Promise((r) => setTimeout(r, LIMITS.retryDelayMs));
      result = await transport(source.url, policy);
      if (!result.failure || !RETRYABLE.has(result.failure)) break;
    }
  }
  /* The clock is read HERE, in the outer shell, and passed in. Nothing below this line. */
  return buildObservation(policy, source.url, result, new Date().toISOString());
}

async function runPool(entries, size, worker) {
  const results = new Array(entries.length);
  let next = 0;
  const runners = Array.from({ length: Math.min(size, entries.length) }, async () => {
    for (;;) {
      const index = next++;
      if (index >= entries.length) return;
      results[index] = await worker(entries[index]);
    }
  });
  await Promise.all(runners);
  return results;
}

let observations;
try {
  observations = await runPool(observable, fixtureDir ? 1 : concurrency, observeOne);
} catch (error) {
  console.error(`✖ runner failure: ${error?.name ?? 'Error'}`);
  process.exit(MONITORING_EXIT.internal);
}

const byOutcome = observations.reduce((acc, o) => {
  acc[o.outcome] = (acc[o.outcome] ?? 0) + 1;
  return acc;
}, {});
const attention = observations.filter((o) => OUTCOME_SEVERITY[o.outcome] === 'attention');
const inconclusive = observations.filter((o) => OUTCOME_SEVERITY[o.outcome] === 'inconclusive');

const report = {
  schema: 'monitoring-run/1',
  asOf,
  scope,
  offline: Boolean(fixtureDir),
  observed: observations.length,
  notEligible: skipped.length,
  withoutFixture: withoutFixture.length,
  byOutcome,
  attention: attention.length,
  inconclusive: inconclusive.length,
  observations,
};

if (asJson) {
  console.log(JSON.stringify(report, null, 2));
} else {
  console.log(
    `Monitoring run (${scope}) as of ${asOf}${fixtureDir ? ' — OFFLINE FIXTURES' : ''}`,
  );
  console.log(
    `  observed: ${observations.length}   not eligible: ${skipped.length}${
      fixtureDir ? `   no fixture: ${withoutFixture.length}` : ''
    }`,
  );
  for (const [outcome, n] of Object.entries(byOutcome).sort()) {
    console.log(`    ${outcome.padEnd(22)} ${n}`);
  }
  if (attention.length > 0) {
    console.log('\nNeeds attention:');
    for (const o of attention) {
      console.log(`  ${o.outcome.padEnd(20)} ${o.sourceId}  (${o.diagnostic ?? ''})`);
    }
  }
  if (inconclusive.length > 0) {
    console.log(
      `\n${inconclusive.length} inconclusive — these say something about our access, not about the document.`,
    );
  }
  console.log('\nAn observation is not a verification. Re-verifying a fact means reading it.');
}

const shouldFail =
  (failOn === 'attention' && attention.length > 0) ||
  (failOn === 'any-finding' && attention.length + inconclusive.length > 0);
/* See the note above `finish()`: exiting here would truncate the report on a pipe. */
process.exitCode = shouldFail ? MONITORING_EXIT.findings : MONITORING_EXIT.ok;
