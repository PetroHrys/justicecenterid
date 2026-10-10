/**
 * Source monitoring — the runner.
 *
 *   node scripts/monitoring/run.mjs --plan                  # what would be observed, no network
 *   node scripts/monitoring/run.mjs --due --as-of=2026-09-17
 *   node scripts/monitoring/run.mjs --source=ie-garda-about-us
 *   node scripts/monitoring/run.mjs --all --limit=20
 *   node scripts/monitoring/run.mjs --fixtures=tests/fixtures/monitoring   # offline
 *   node scripts/monitoring/run.mjs --due --json
 *   node scripts/monitoring/run.mjs --source=ch-fedpol --accept   # advance the baseline
 *   node scripts/monitoring/run.mjs --all --deadline-seconds=600  # stop cleanly at ten minutes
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
const { observationAddress } = await import(pathToFileURL('./src/monitoring/surface.ts').href);
const { observeUrl } = await import('./fetch.mjs');
const { extractPdf } = await import('./pdf-extract.mjs');
const { observeStatute } = await import('./esbirka-observe.mjs');
const { readsStatuteFragments } = await import(
  pathToFileURL('./src/monitoring/esbirka.ts').href
);
const { PDF_LIMITS } = await import(pathToFileURL('./src/monitoring/pdf.ts').href);
const {
  acceptObservation,
  classifyChange,
  emptyBaseline,
  needsReview,
  orphanedEntries,
  validateBaseline,
  BASELINE_SCHEMA_VERSION,
  HISTORY_LIMIT,
} = await import(pathToFileURL('./src/monitoring/history.ts').href);
const { readBaseline, writeBaseline, BASELINE_PATH } = await import('./store.mjs');
const { buildQueue, queueSummary } = await import(
  pathToFileURL('./src/monitoring/queue.ts').href
);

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
if (!['never', 'attention', 'review', 'any-finding'].includes(failOn)) {
  usage(`--fail-on must be never, attention, review or any-finding, got "${failOn}"`);
}

/*
 * `--accept` is the ONLY way the baseline advances, and it is a person's action. The scheduled
 * job never passes it: a robot that can accept its own findings is a robot that can decide a
 * recruitment requirement changed and then decide it did not matter.
 */
const accept = flag('accept');
/** Remove baseline entries whose source no longer exists. Only meaningful with --accept. */
const prune = flag('prune');

const limit = option('limit') ? Number(option('limit')) : LIMITS.maxSourcesPerRun;
if (!Number.isInteger(limit) || limit < 1 || limit > LIMITS.maxSourcesPerRun) {
  usage(`--limit must be an integer between 1 and ${LIMITS.maxSourcesPerRun}`);
}
const concurrency = option('concurrency') ? Number(option('concurrency')) : LIMITS.concurrency;
if (!Number.isInteger(concurrency) || concurrency < 1 || concurrency > 8) {
  usage('--concurrency must be an integer between 1 and 8');
}

/*
 * A DEADLINE, not just a per-request timeout.
 *
 * Found by a scale analysis rather than by a failure: at a hundred sources the run takes ninety
 * seconds and the worst case is six minutes, comfortably inside the twenty-minute workflow
 * timeout. At a thousand it is fifteen minutes expected and SIXTY-THREE worst case — and the
 * failure mode there is the bad one. The runner would be killed mid-flight by the workflow, no
 * report would be uploaded, and the run would look like an infrastructure fault rather than a
 * coverage shortfall.
 *
 * So the run stops itself first and says what it did not reach. A partial report that knows it
 * is partial is worth far more than a complete one that never arrives.
 */
const deadlineSeconds = option('deadline-seconds')
  ? Number(option('deadline-seconds'))
  : LIMITS.runDeadlineSeconds;
if (!Number.isInteger(deadlineSeconds) || deadlineSeconds < 10 || deadlineSeconds > 3600) {
  usage('--deadline-seconds must be an integer between 10 and 3600');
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
/* Baseline                                                                    */
/* -------------------------------------------------------------------------- */
/*
 * Read BEFORE the network work, so a corrupt store fails in a second rather than after two
 * minutes of requests — and so it fails before anything has been observed that would be lost.
 */
let baselineState;
try {
  baselineState = readBaseline(validateBaseline, emptyBaseline, BASELINE_PATH);
} catch (error) {
  console.error(`✖ ${error.message}`);
  for (const problem of error.problems ?? []) {
    console.error(`   ${problem.path}: ${problem.problem}`);
  }
  console.error(
    '   The baseline is corrupt, not empty. Restore it from git rather than deleting it:',
  );
  console.error(`   git checkout -- ${BASELINE_PATH}`);
  process.exit(MONITORING_EXIT.corruptState);
}

/* -------------------------------------------------------------------------- */
/* Run                                                                         */
/* -------------------------------------------------------------------------- */

const RETRYABLE = new Set(['timeout', 'connection']);

/* One request, retried on the transient failures only, exactly as every source has always been. */
async function requestWithRetry(url, policy) {
  let result = await transport(url, policy);
  if (!fixtureDir && result.failure && RETRYABLE.has(result.failure)) {
    for (let attempt = 0; attempt < LIMITS.maxRetries; attempt += 1) {
      await new Promise((r) => setTimeout(r, LIMITS.retryDelayMs));
      result = await transport(url, policy);
      if (!result.failure || !RETRYABLE.has(result.failure)) break;
    }
  }
  return result;
}

async function observeOne(entry) {
  const { source, policy } = entry;
  /* Where monitoring is meant to look: the resolved target, else the citation (Wave 133). */
  const address = observationAddress(policy, source.url);
  /*
   * An official Czech statute edition (Wave 159): several bounded requests, judged together by the
   * statute reader. The clock is read here, in the shell, as for every other source.
   */
  if (readsStatuteFragments(policy.evidenceScope)) {
    return observeStatute(
      address,
      policy,
      requestWithRetry,
      new Date().toISOString(),
      Date.now,
    );
  }
  let result = await requestWithRetry(address, policy);
  /*
   * A PDF the server said was a PDF: its bytes go to the sandboxed extractor and nowhere else, and
   * are dropped as soon as it answers. What reaches the pure layer is the extractor's outcome and,
   * for a successful reading, the page texts — in memory, for one normalization, then gone.
   */
  if (result.bodyBytes) {
    const bytes = result.bodyBytes;
    delete result.bodyBytes;
    result.pdf = await extractPdf(bytes, {
      limits: { ...PDF_LIMITS, maxBytes: LIMITS.maxBytes },
    });
  }
  /* The clock is read HERE, in the outer shell, and passed in. Nothing below this line. */
  return buildObservation(policy, address, result, new Date().toISOString());
}

async function runPool(entries, size, worker, deadlineAt) {
  const results = new Array(entries.length);
  let next = 0;
  let abandoned = 0;
  const runners = Array.from({ length: Math.min(size, entries.length) }, async () => {
    for (;;) {
      const index = next++;
      if (index >= entries.length) return;
      if (Date.now() >= deadlineAt) {
        abandoned += 1;
        continue;
      }
      results[index] = await worker(entries[index]);
    }
  });
  await Promise.all(runners);
  return { results: results.filter(Boolean), abandoned };
}

let observations;
let abandonedForTime = 0;
try {
  /* The clock is read here, in the shell, and turned into an absolute instant the pool checks. */
  const deadlineAt = Date.now() + deadlineSeconds * 1000;
  const pooled = await runPool(
    observable,
    fixtureDir ? 1 : concurrency,
    observeOne,
    deadlineAt,
  );
  observations = pooled.results;
  abandonedForTime = pooled.abandoned;
} catch (error) {
  console.error(`✖ runner failure: ${error?.name ?? 'Error'}`);
  process.exit(MONITORING_EXIT.internal);
}

const changes = observations.map((o) =>
  classifyChange(baselineState.baseline.entries[o.sourceId], o),
);
const byChange = changes.reduce((acc, c) => {
  acc[c.class] = (acc[c.class] ?? 0) + 1;
  return acc;
}, {});
const review = changes.filter((c) => needsReview(c.class));

const byOutcome = observations.reduce((acc, o) => {
  acc[o.outcome] = (acc[o.outcome] ?? 0) + 1;
  return acc;
}, {});
const attention = observations.filter((o) => OUTCOME_SEVERITY[o.outcome] === 'attention');
const inconclusive = observations.filter((o) => OUTCOME_SEVERITY[o.outcome] === 'inconclusive');

/*
 * The editorial queue. Built from the SAME observations and changes the report carries, so the
 * two can never disagree, and deduplicated to one entry per source — a source that is 404,
 * overdue and blocked at once is one problem to a person.
 */
const observationById = new Map(observations.map((o) => [o.sourceId, o]));
const changeLookup = new Map(changes.map((c) => [c.sourceId, c]));
const queue = buildQueue(
  plan.map(({ source }) => ({
    source,
    observation: observationById.get(source.id),
    change: changeLookup.get(source.id),
  })),
  asOf,
);
const queueCounts = queueSummary(queue);

const knownSourceIds = new Set(SOURCES.map((s) => s.id));
const orphans = orphanedEntries(baselineState.baseline, knownSourceIds);

const report = {
  schema: 'monitoring-run/2',
  asOf,
  scope,
  offline: Boolean(fixtureDir),
  baseline: {
    path: BASELINE_PATH,
    exists: baselineState.exists,
    schema: BASELINE_SCHEMA_VERSION,
    entries: Object.keys(baselineState.baseline.entries).length,
    updatedOn: baselineState.baseline.updatedOn,
    historyLimit: HISTORY_LIMIT,
    orphaned: orphans,
  },
  observed: observations.length,
  /*
   * Coverage is reported explicitly, so a partial run cannot be read as a complete one. A
   * report that says "102 observed" when 102 were requested and one that says "102 observed"
   * when 400 were requested are different claims, and only one of them means "everything is
   * fine".
   */
  coverage: {
    requested: observable.length,
    observed: observations.length,
    abandonedForTime,
    deadlineSeconds,
    complete: abandonedForTime === 0,
  },
  notEligible: skipped.length,
  withoutFixture: withoutFixture.length,
  byOutcome,
  byChange,
  attention: attention.length,
  inconclusive: inconclusive.length,
  needsReview: review.length,
  queue: { asOf, counts: queueCounts, entries: queue },
  changes,
  observations,
  /*
   * Wave 70. One row per observation, joining what was looked at to what was concluded, so a
   * reader does not have to correlate three arrays by source id to answer the only question
   * that matters: was this a fact about the document, or about the way we looked at it?
   *
   * Bounded by construction — every field is an identifier, an enum value, a short reason or a
   * boolean. No extracted text, and no page of anybody else's is reconstructible from it.
   */
  surfaces: observations.map((observation) => {
    const entry = observable.find((e) => e.source.id === observation.sourceId);
    const change = changeLookup.get(observation.sourceId);
    const target = entry?.policy.target;
    return {
      sourceId: observation.sourceId,
      mode: entry?.policy.mode ?? 'unknown',
      targetRelation: target?.relation ?? 'same-document',
      observationUrl: observation.requestedUrl,
      scopeIdentity: observation.scopeIdentity ?? null,
      scopeOutcome: observation.scopeOutcome ?? null,
      outcome: observation.outcome,
      comparability: change?.comparability ?? null,
      changeClass: change?.class ?? null,
      reason: change?.reason ? String(change.reason).slice(0, 240) : null,
      editorialReview: change ? needsReview(change.class) : false,
    };
  }),
};

/* -------------------------------------------------------------------------- */
/* Accepting                                                                   */
/* -------------------------------------------------------------------------- */
/*
 * Runs BEFORE the report is serialised, so its result is part of the report rather than prose
 * appended after it. The first version pushed a human sentence onto the output after the JSON
 * had already been stringified, which made `--json --accept` emit a valid document followed by
 * text — invalid JSON, produced only on the one code path a person would pipe into something.
 *
 * Accepting is a PERSON's action. The scheduled workflow never passes --accept: a robot that
 * can accept its own findings can decide a recruitment requirement changed and then decide it
 * did not matter.
 */
if (accept) {
  let next = baselineState.baseline;
  let acceptedCount = 0;
  for (const observation of observations) {
    const before = next;
    /* Inconclusive observations are refused inside acceptObservation, so a 403 can never
       overwrite a good fingerprint with nothing. */
    next = acceptObservation(next, observation, asOf);
    if (next !== before) acceptedCount += 1;
  }
  let pruned = 0;
  if (prune && orphans.length > 0) {
    const entries = { ...next.entries };
    for (const id of orphans) delete entries[id];
    next = { ...next, entries, updatedOn: asOf };
    pruned = orphans.length;
  }
  try {
    writeBaseline(next, BASELINE_PATH);
  } catch (error) {
    console.error(`✖ ${error.message}`);
    process.exit(MONITORING_EXIT.corruptState);
  }
  report.accepted = { observations: acceptedCount, pruned, path: BASELINE_PATH };
}

const out = [];
if (asJson) {
  out.push(JSON.stringify(report, null, 2));
} else {
  out.push(`Monitoring run (${scope}) as of ${asOf}${fixtureDir ? ' — OFFLINE FIXTURES' : ''}`);
  out.push(
    `  observed: ${observations.length}   not eligible: ${skipped.length}${
      fixtureDir ? `   no fixture: ${withoutFixture.length}` : ''
    }`,
  );
  out.push(
    `  baseline: ${report.baseline.entries} accepted entr${
      report.baseline.entries === 1 ? 'y' : 'ies'
    }${baselineState.exists ? '' : ' (no baseline file yet — everything is a first observation)'}`,
  );

  out.push('', '  observed as:');
  for (const [outcome, n] of Object.entries(byOutcome).sort()) {
    out.push(`    ${outcome.padEnd(24)} ${n}`);
  }
  out.push('', '  compared to the accepted baseline:');
  for (const [cls, n] of Object.entries(byChange).sort()) {
    out.push(`    ${cls.padEnd(32)} ${n}`);
  }

  if (queue.length > 0) {
    out.push('', `Review queue as of ${asOf} — ${queue.length} source(s):`);
    out.push(
      `    broken ${queueCounts.broken}   changed ${queueCounts.changed}   blocked ${queueCounts.blocked}   stale ${queueCounts.none}`,
    );
    for (const entry of queue.slice(0, 40)) {
      out.push(`  [${entry.severity}/${entry.urgency}] ${entry.sourceId}`);
      out.push(`      ${entry.reason}`);
      out.push(`      → ${entry.action}`);
    }
    if (queue.length > 40) out.push(`  … and ${queue.length - 40} more (use --json)`);
  }
  if (review.length > 0) {
    out.push('', 'Needs editorial review — a difference, not a conclusion:');
    for (const c of review) {
      out.push(`  ${c.class.padEnd(32)} ${c.sourceId}`);
      out.push(`      ${c.reason}`);
      if (c.previousUrl) out.push(`      was: ${c.previousUrl}`);
      if (c.currentUrl) out.push(`      now: ${c.currentUrl}`);
    }
  }
  if (attention.length > 0) {
    out.push('', 'Needs attention — the document, not our access:');
    for (const o of attention) {
      out.push(`  ${o.outcome.padEnd(20)} ${o.sourceId}  (${o.diagnostic ?? ''})`);
    }
  }
  if (inconclusive.length > 0) {
    out.push(
      '',
      `${inconclusive.length} inconclusive — these say something about our access, not about the document.`,
    );
  }
  if (orphans.length > 0) {
    out.push(
      '',
      `${orphans.length} baseline entr${orphans.length === 1 ? 'y has' : 'ies have'} no source any more: ${orphans.join(', ')}`,
    );
    out.push('Run with --accept --prune to remove them.');
  }
  if (report.accepted) {
    out.push(
      '',
      `Accepted ${report.accepted.observations} observation(s)${
        report.accepted.pruned > 0 ? ` and pruned ${report.accepted.pruned} orphan(s)` : ''
      } into ${report.accepted.path}.`,
    );
    out.push('Review the diff before committing it. The baseline is a reviewed artefact.');
  }
  if (abandonedForTime > 0) {
    out.push(
      '',
      `INCOMPLETE: ${abandonedForTime} source(s) were not reached inside the ${deadlineSeconds}s deadline.`,
      'This is a coverage shortfall, not a failure. Narrow the scope, or raise --deadline-seconds.',
    );
  }
  out.push('', 'An observation is not a verification. Re-verifying a fact means reading it.');
}

const shouldFail =
  (failOn === 'attention' && attention.length > 0) ||
  (failOn === 'review' && review.length > 0) ||
  (failOn === 'any-finding' && attention.length + inconclusive.length + review.length > 0);
emit(out.join('\n'), shouldFail ? MONITORING_EXIT.findings : MONITORING_EXIT.ok);
