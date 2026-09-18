/**
 * Generate the revocation manifest from an observation report.
 *
 *   node scripts/publication/generate-manifest.mjs --report=monitoring-report.json
 *   node scripts/publication/generate-manifest.mjs --report=... --out=data/publication/revocations.json
 *   node scripts/publication/generate-manifest.mjs --report=... --dry-run
 *
 * ---------------------------------------------------------------------------
 * THIS SCRIPT CAN ONLY EVER TAKE TRUST AWAY
 * ---------------------------------------------------------------------------
 * There is no code path here that emits `confirmed`, and `verifyManifest` refuses the value
 * anyway. That is the point of separating this artefact from the accepted baseline: the worst a
 * compromised or buggy monitor can do is revoke too much, which is loud, visible and safe. It
 * cannot grant trust to anything.
 *
 * It never writes `data/monitoring/baseline.json`, and a guard asserts the string does not
 * appear in this file.
 *
 * Exit codes: 0 written (or nothing to write), 2 usage, 3 unreadable report.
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
import { register } from 'node:module';
import { pathToFileURL } from 'node:url';

register('./scripts/ts-resolve-hook.mjs', pathToFileURL('./'));

const { dependantsOf } = await import(pathToFileURL('./src/publication/dependencies.ts').href);
const { restorationFor } = await import(pathToFileURL('./src/publication/impact.ts').href);
const { MANIFEST_SCHEMA_VERSION } = await import(
  pathToFileURL('./src/publication/manifest.ts').href
);
const { POLICY_VERSION, UNAVAILABILITY_THRESHOLD_RUNS } = await import(
  pathToFileURL('./src/publication/types.ts').href
);

const args = process.argv.slice(2);
const option = (name) => args.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3);
const dryRun = args.includes('--dry-run');
const reportPath = option('report');
const outPath = option('out') ?? join('data', 'publication', 'revocations.json');

if (!reportPath) {
  console.error('✖ --report=<monitoring report json> is required');
  process.exit(2);
}
if (!existsSync(reportPath)) {
  console.error(`✖ report not found: ${reportPath}`);
  process.exit(2);
}

let report;
try {
  report = JSON.parse(readFileSync(reportPath, 'utf8'));
} catch {
  console.error('✖ the observation report is not valid JSON');
  process.exit(3);
}

/**
 * Which change classes revoke, and with what reason.
 *
 * `inconclusive` is absent on purpose. A single blocked or timed-out observation says something
 * about our access and nothing about the document; revoking on it would let a publisher's bad
 * afternoon take a page down. Sustained unavailability is handled separately, by a counter the
 * runner maintains across runs.
 */
const REVOKING = {
  'content-differs': 'evidence-changed',
  'content-and-destination-differ': 'evidence-changed',
  'destination-changed': 'evidence-destination-changed',
  'not-comparable': 'evidence-not-comparable',
};

/**
 * Incomparability we caused ourselves, which must not be charged to the publisher.
 *
 * `not-comparable` covers two quite different situations, and revoking on both of them means
 * revoking every dependant in the corpus the night somebody improves the normalizer or corrects
 * an evidence scope. That is not a fact about any source; it is us changing the ruler.
 *
 * These two reasons are the ones where the publisher's document may be untouched and the
 * comparison broke for our own reasons. They require an editor to re-accept the baseline — which
 * they already do, because an unaccepted change stays reported until somebody looks — but they
 * take nothing down in the meantime.
 *
 * Every OTHER reason for incomparability is about the document or the response: a baseline that
 * is not content, an observation that is not content, a content type that changed under us.
 * Those keep revoking, because in each of them something at the far end moved.
 *
 * `evidence-scope-missing` is absent from REVOKING for the same reason and a stronger one: a
 * region that could not be found is a technical extraction failure, not a factual change, and
 * taking pages down for a selector would be the mirror of the defect Wave 66 fixed. It cannot
 * hide anything either — it never reads as `unchanged`, it enters the review queue, and it can
 * never renew a lease, so trust decays on the ordinary expiry path.
 */
const SELF_INFLICTED = new Set(['normalizer-version-differs', 'scope-differs']);

const generatedAt = new Date().toISOString();
const runId =
  report.runId ?? `${report.asOf ?? generatedAt.slice(0, 10)}-${report.scope ?? 'run'}`;

const entries = [];
const seen = new Set();
const needingReacceptance = [];

for (const change of report.changes ?? []) {
  const reason = REVOKING[change.class];
  if (!reason) continue;
  if (change.class === 'not-comparable' && SELF_INFLICTED.has(change.comparability)) {
    needingReacceptance.push(`${change.sourceId} (${change.comparability})`);
    continue;
  }
  for (const dependency of dependantsOf(change.sourceId)) {
    const key = `${change.sourceId}|${dependency.contentId}`;
    if (seen.has(key)) continue;
    seen.add(key);
    entries.push({
      contentId: dependency.contentId,
      effectiveFrom: generatedAt,
      /* Bounded: at most 16 hex characters, never a body, never a diagnostic. */
      evidence: {
        runId,
        ...(change.currentFingerprint
          ? { fingerprintPrefix: String(change.currentFingerprint).slice(0, 16) }
          : {}),
      },
      reason,
      restorationRequirement: restorationFor(reason),
      sourceId: change.sourceId,
      /* Automation may only ever set a state that REDUCES trust. */
      state: 'awaiting-review',
    });
  }
}

/* Sustained unavailability, counted by the observation report rather than inferred here. */
for (const observation of report.observations ?? []) {
  if ((observation.consecutiveUnobserved ?? 0) < UNAVAILABILITY_THRESHOLD_RUNS) continue;
  for (const dependency of dependantsOf(observation.sourceId)) {
    const key = `${observation.sourceId}|${dependency.contentId}`;
    if (seen.has(key)) continue;
    seen.add(key);
    entries.push({
      contentId: dependency.contentId,
      effectiveFrom: generatedAt,
      evidence: { runId },
      reason: 'evidence-unavailable-beyond-policy',
      restorationRequirement: restorationFor('evidence-unavailable-beyond-policy'),
      sourceId: observation.sourceId,
      state: 'unavailable',
    });
  }
}

entries.sort(
  (a, b) => a.contentId.localeCompare(b.contentId) || a.sourceId.localeCompare(b.sourceId),
);

const manifest = {
  entries,
  generatedAt,
  policyVersion: POLICY_VERSION,
  runId,
  schema: MANIFEST_SCHEMA_VERSION,
};

const body = `${JSON.stringify(manifest, null, 2)}\n`;

if (dryRun) {
  process.stdout.write(`${body}`, () => process.exit(0));
} else {
  /*
   * Atomic write: temporary file in the SAME directory, fsynced, then renamed over the target.
   * A rename within a filesystem is atomic, so a reader — including a build — sees either the
   * whole previous manifest or the whole new one, never a fragment. A partially written safety
   * artefact is the shape that would make a build trust half a revocation list.
   */
  const directory = dirname(outPath);
  mkdirSync(directory, { recursive: true });
  const temporary = join(directory, `.revocations.${process.pid}.tmp`);
  let handle;
  try {
    handle = openSync(temporary, 'wx');
    writeSync(handle, body);
    fsyncSync(handle);
  } finally {
    if (handle !== undefined) closeSync(handle);
  }
  try {
    renameSync(temporary, outPath);
  } catch (error) {
    try {
      unlinkSync(temporary);
    } catch {
      /* already gone */
    }
    console.error(`✖ could not replace the manifest: ${error?.code ?? 'unknown'}`);
    process.exit(3);
  }
  const tail =
    needingReacceptance.length > 0
      ? `\n${needingReacceptance.length} source(s) need an editor to review and re-accept the recorded evidence, and were NOT revoked: ${needingReacceptance.join(', ')}\n`
      : '';
  process.stdout.write(`Wrote ${entries.length} revocation(s) to ${outPath}\n${tail}`, () =>
    process.exit(0),
  );
}
