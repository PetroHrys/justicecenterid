import type { PublicationState, ReasonCode, RevocationEvent } from './types';
import { POLICY_VERSION, REASON_CODES } from './types';

/**
 * The revocation manifest: machine-generated, never editorial.
 *
 * ---------------------------------------------------------------------------
 * WHY IT IS A SEPARATE ARTEFACT FROM THE BASELINE
 * ---------------------------------------------------------------------------
 * `data/monitoring/baseline.json` is the state an EDITOR accepted. This file is what AUTOMATION
 * withdrew. Keeping them apart is what makes the asymmetry enforceable at the filesystem level:
 * the monitor may produce this one and may not touch the other, and a workflow that could write
 * both would have acceptance authority whatever its code claimed.
 *
 * ---------------------------------------------------------------------------
 * AN INVALID MANIFEST IS NEVER "EVERYTHING IS FINE"
 * ---------------------------------------------------------------------------
 * The defining question for a safety artefact is what happens when it is missing, truncated,
 * from the future, or from a version nobody recognises. The tempting answer — treat it as an
 * empty revocation list — is the worst possible one: a corrupt file would silently restore
 * trust in everything it was supposed to withdraw.
 *
 * So `readManifestSafely` returns a DEGRADED result rather than an empty one, and the build
 * renders every declared dependant in its fallback state. See
 * docs/publication/fail-closed-definition.md §2: a failure that leaves the positive claim
 * visible is fail-open, and that includes a failure to read our own file.
 */

export const MANIFEST_SCHEMA_VERSION = 1;

/**
 * How old a manifest may be before the build stops trusting it.
 *
 * Slightly longer than the weekly observation cadence, so one missed run is tolerated and two
 * are not. A manifest older than this means the monitor has stopped running, and a build that
 * kept trusting it would be treating "nobody has checked" as "nothing is wrong".
 */
export const MANIFEST_MAX_AGE_DAYS = 10;

export interface ManifestEntry {
  sourceId: string;
  contentId: string;
  state: Extract<PublicationState, 'awaiting-review' | 'unavailable'>;
  reason: ReasonCode;
  /** ISO instant the revocation takes effect. */
  effectiveFrom: string;
  /** Bounded evidence reference. A run id and at most 16 hex characters. Never a body. */
  evidence?: { runId: string; fingerprintPrefix?: string };
  restorationRequirement: RevocationEvent['restorationRequirement'];
}

export interface RevocationManifest {
  schema: number;
  policyVersion: string;
  /** ISO instant the manifest was generated. */
  generatedAt: string;
  /** The observation run that produced it, so a replay is identifiable. */
  runId: string;
  entries: ManifestEntry[];
}

/** Why a manifest could not be trusted. */
export const MANIFEST_PROBLEMS = [
  'missing',
  'unparseable',
  'unsupported-version',
  'malformed',
  'stale',
  'future-dated',
  'duplicate-entries',
  'unknown-source',
  'unknown-content',
] as const;
export type ManifestProblem = (typeof MANIFEST_PROBLEMS)[number];

export interface ManifestVerdict {
  /** Whether the build may rely on this manifest's entries. */
  usable: boolean;
  problems: { problem: ManifestProblem; detail: string }[];
  /** Entries the build should apply. Empty whenever `usable` is false. */
  entries: readonly ManifestEntry[];
}

const HEX_16 = /^[0-9a-f]{1,16}$/;
/**
 * A UTC instant, with any number of fractional-second digits.
 *
 * The first form demanded exactly three, because that is what JavaScript's `toISOString`
 * produces. A generator written in any other language — Python's `isoformat` emits six — would
 * have produced a manifest this validator rejected, degrading thirty pages for no reason at
 * all. A self-inflicted outage caused by a validator being narrower than the format it claims
 * to accept.
 *
 * Still strict about the things that matter: UTC only, no offset forms, no bare dates.
 */
const ISO_INSTANT = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?Z$/;

function daysBetweenInstants(from: string, to: string): number {
  return (Date.parse(to) - Date.parse(from)) / 86_400_000;
}

/**
 * Validate a parsed manifest against an explicit instant and the known universe of ids.
 *
 * Every rejection is a case where trusting the file would have been worse than distrusting it.
 * `asOf` is a parameter: a build must judge staleness against its OWN instant, never against
 * anything the manifest says about itself, or a future-dated manifest could declare itself
 * fresh forever.
 */
export function verifyManifest(
  value: unknown,
  asOf: string,
  known: { sourceIds: ReadonlySet<string>; contentIds: ReadonlySet<string> },
): ManifestVerdict {
  const problems: ManifestVerdict['problems'] = [];
  const reject = (problem: ManifestProblem, detail: string) =>
    problems.push({ problem, detail });

  if (value === null || typeof value !== 'object') {
    return {
      usable: false,
      problems: [{ problem: 'malformed', detail: 'not an object' }],
      entries: [],
    };
  }
  const manifest = value as Partial<RevocationManifest>;

  if (manifest.schema !== MANIFEST_SCHEMA_VERSION) {
    /*
     * An unknown version is refused rather than best-effort imported. A future writer may mean
     * something different by the same field name, and guessing would produce revocations nobody
     * can account for — or, worse, silently drop them.
     */
    reject(
      'unsupported-version',
      `expected ${MANIFEST_SCHEMA_VERSION}, found ${String(manifest.schema)}`,
    );
  }
  if (manifest.policyVersion !== POLICY_VERSION) {
    reject(
      'malformed',
      `policy version ${String(manifest.policyVersion)} is not ${POLICY_VERSION}`,
    );
  }
  if (typeof manifest.runId !== 'string' || manifest.runId.length === 0) {
    reject('malformed', 'missing runId');
  }
  if (typeof manifest.generatedAt !== 'string' || !ISO_INSTANT.test(manifest.generatedAt)) {
    reject('malformed', 'generatedAt is not an ISO instant');
  } else {
    const age = daysBetweenInstants(manifest.generatedAt, asOf);
    if (age < 0) {
      /* A clock-skew tolerance would be an invitation. A manifest from the future is either a
         broken clock or a replay, and neither should be trusted. */
      reject('future-dated', `generated ${(-age).toFixed(2)} days after the build instant`);
    } else if (age > MANIFEST_MAX_AGE_DAYS) {
      reject(
        'stale',
        `generated ${age.toFixed(1)} days ago, limit is ${MANIFEST_MAX_AGE_DAYS}`,
      );
    }
  }

  if (!Array.isArray(manifest.entries)) {
    reject('malformed', 'entries is not an array');
    return { usable: false, problems, entries: [] };
  }

  const seen = new Set<string>();
  for (const [index, raw] of manifest.entries.entries()) {
    const at = `entries[${index}]`;
    if (raw === null || typeof raw !== 'object') {
      reject('malformed', `${at} is not an object`);
      continue;
    }
    const entry = raw as Partial<ManifestEntry>;

    if (typeof entry.sourceId !== 'string' || !known.sourceIds.has(entry.sourceId)) {
      reject('unknown-source', `${at} names ${String(entry.sourceId)}`);
    }
    if (typeof entry.contentId !== 'string' || !known.contentIds.has(entry.contentId)) {
      reject('unknown-content', `${at} names ${String(entry.contentId)}`);
    }
    if (entry.state !== 'awaiting-review' && entry.state !== 'unavailable') {
      /*
       * The manifest can only ever REDUCE trust. There is no representable value that grants
       * it — `confirmed` in this field is not a validation failure to be tidied up, it is an
       * attempt to use the automated artefact for an editorial act.
       */
      reject(
        'malformed',
        `${at} declares state ${String(entry.state)}, which automation may not set`,
      );
    }
    if (
      typeof entry.reason !== 'string' ||
      !(REASON_CODES as readonly string[]).includes(entry.reason)
    ) {
      reject('malformed', `${at} has reason ${String(entry.reason)}`);
    }
    if (entry.reason === 'editor-accepted' || entry.reason === 'editor-restored') {
      reject('malformed', `${at} carries an editorial reason in an automated artefact`);
    }
    if (typeof entry.effectiveFrom !== 'string' || !ISO_INSTANT.test(entry.effectiveFrom)) {
      reject('malformed', `${at} effectiveFrom is not an ISO instant`);
    }
    if (entry.evidence) {
      if (typeof entry.evidence.runId !== 'string') {
        reject('malformed', `${at} evidence has no runId`);
      }
      const prefix = entry.evidence.fingerprintPrefix;
      if (prefix !== undefined && !HEX_16.test(prefix)) {
        /* Bounded on purpose: a full digest is not needed to identify a state, and an
           unbounded string here is a channel for arbitrary content to reach a build. */
        reject('malformed', `${at} fingerprintPrefix is not at most 16 hex characters`);
      }
    }
    const key = `${entry.sourceId}|${entry.contentId}`;
    if (seen.has(key)) reject('duplicate-entries', `${at} repeats ${key}`);
    seen.add(key);
  }

  return {
    usable: problems.length === 0,
    problems,
    entries: problems.length === 0 ? (manifest.entries as ManifestEntry[]) : [],
  };
}

/**
 * What the build must do when a manifest cannot be trusted.
 *
 * `degrade` is the answer, and it is not the obvious one. A build FAILURE would be tidier and is
 * wrong: the previous deployment stays online, so a build that refuses to run preserves exactly
 * the state it was refusing to publish. Degrading produces an artefact in which every declared
 * dependant is shown in its fallback state — pessimistic, publishable, and honest.
 *
 * `trust` is reachable only when there is nothing wrong with the file.
 */
export type ManifestPosture = 'trust' | 'degrade';

export function postureFor(verdict: ManifestVerdict): ManifestPosture {
  return verdict.usable ? 'trust' : 'degrade';
}

/** An empty, valid manifest. Used when the monitor found nothing to revoke. */
export function emptyManifest(generatedAt: string, runId: string): RevocationManifest {
  return {
    schema: MANIFEST_SCHEMA_VERSION,
    policyVersion: POLICY_VERSION,
    generatedAt,
    runId,
    entries: [],
  };
}
