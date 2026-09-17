import { assessLease } from './lease';
import type {
  AcceptanceEvent,
  EvidenceLease,
  PublicationDependency,
  PublicationEvent,
  PublicationState,
  ReasonCode,
  RevocationEvent,
  SafeState,
} from './types';
import { mayPresentAsCurrent } from './types';

/**
 * The publication state machine, and the asymmetry it exists to enforce.
 *
 * ---------------------------------------------------------------------------
 * REVOCATION IS MONOTONIC
 * ---------------------------------------------------------------------------
 * Once trust is withdrawn it stays withdrawn until a PERMITTED restoration event occurs. There
 * is no path from `awaiting-review` back to `confirmed` that does not pass through an
 * `AcceptanceEvent` whose actor is an editor.
 *
 * This is what makes the system safe against its own bugs. A second observation that happens to
 * look fine, a manifest that arrives without the revocation, a run that misses the source
 * entirely — none of them can lift a revocation, because lifting requires an event that
 * automation cannot produce.
 *
 * ---------------------------------------------------------------------------
 * THE ONE AUTOMATIC DOOR, AND WHY IT IS SAFE
 * ---------------------------------------------------------------------------
 * `automatic-if-evidence-identical` exists for the case where a revocation was raised because
 * we could not *see* the evidence — a timeout, a block, an unavailability threshold — and a
 * later observation shows the evidence is byte-identical to what an editor already accepted.
 *
 * Restoring there asserts nothing new. The editor's acceptance is still the only grant of trust;
 * automation merely stops interrupting it. A CHANGED fingerprint can never take this door, and
 * `applyEvent` enforces that by comparing against the accepted fingerprint rather than trusting
 * the event's own claim about itself.
 *
 * Pure. `asOf` is always a parameter; nothing here reads a clock.
 */

export interface PublicationRecord {
  contentId: string;
  sourceId: string;
  state: PublicationState;
  reason: ReasonCode;
  /** Present while the record is leased. Absent once revoked or withdrawn. */
  lease?: EvidenceLease;
  /** The fingerprint an editor accepted, carried so a restoration can be checked against it. */
  acceptedFingerprint?: string;
  /** Consecutive runs in which the source could not be observed. */
  unobservedRuns: number;
  /** Appended, never rewritten. Bounded by the caller. */
  history: { at: string; from: PublicationState; to: PublicationState; reason: ReasonCode }[];
}

/** A record that has never been seen by this system. */
export function unknownRecord(contentId: string, sourceId: string): PublicationRecord {
  return {
    contentId,
    sourceId,
    state: 'unknown',
    reason: 'evidence-never-established',
    unobservedRuns: 0,
    history: [],
  };
}

/** States from which no automated event may move the record. */
const AUTOMATION_CANNOT_LEAVE: ReadonlySet<PublicationState> = new Set([
  'withdrawn',
  'historical',
]);

function transition(
  record: PublicationRecord,
  to: PublicationState,
  reason: ReasonCode,
  at: string,
  extra: Partial<PublicationRecord> = {},
): PublicationRecord {
  if (record.state === to && record.reason === reason) return record;
  return {
    ...record,
    ...extra,
    state: to,
    reason,
    history: [...record.history, { at, from: record.state, to, reason }],
  };
}

/**
 * Apply one event.
 *
 * Total: every event produces a record. Idempotent: applying the same event twice produces the
 * same record, so a replayed manifest cannot accumulate history or change an outcome.
 */
export function applyEvent(
  record: PublicationRecord,
  event: PublicationEvent,
  at: string,
): PublicationRecord {
  return event.kind === 'revocation'
    ? applyRevocation(record, event, at)
    : applyAcceptance(record, event, at);
}

function applyRevocation(
  record: PublicationRecord,
  event: RevocationEvent,
  at: string,
): PublicationRecord {
  /*
   * An editor's withdrawal, and a declaration that content is historical, are editorial
   * positions. Automation must not overwrite them — not even with a more restrictive state,
   * because "withdrawn" and "under review" say different things to a reader and only a person
   * can choose between them.
   */
  if (AUTOMATION_CANNOT_LEAVE.has(record.state)) return record;

  const to: PublicationState =
    event.reason === 'evidence-unavailable-beyond-policy' || event.reason === 'lease-expired'
      ? 'unavailable'
      : 'awaiting-review';

  /* The lease is dropped: a revoked record holds no right to be presented as current. */
  const next = transition(record, to, event.reason, at, { lease: undefined });
  return next;
}

function applyAcceptance(
  record: PublicationRecord,
  event: AcceptanceEvent,
  at: string,
): PublicationRecord {
  /*
   * The type says `actor: 'editor'` and this checks it anyway. A manifest is JSON on disk; a
   * type is a compile-time promise about code, not a guarantee about a file that was parsed.
   * Any actor but an editor is refused here, which is the runtime half of the asymmetry.
   */
  if (event.actor !== 'editor') return record;

  if (event.reason === 'editor-withdrew') {
    return transition(record, 'withdrawn', 'editor-withdrew', at, { lease: undefined });
  }

  return transition(record, 'confirmed', event.reason, at, {
    acceptedFingerprint: event.fingerprint ?? record.acceptedFingerprint,
    unobservedRuns: 0,
  });
}

/**
 * Whether a revoked record may be restored automatically.
 *
 * Compares against the record's OWN accepted fingerprint, not against anything the event
 * claims. An event that asserts "the evidence is identical" is not evidence that it is.
 */
export function mayRestoreAutomatically(
  record: PublicationRecord,
  observation: { outcome: string; fingerprint?: string; normalizerVersion?: string },
  acceptedNormalizerVersion?: string,
): boolean {
  if (record.state !== 'unavailable') return false;
  if (record.reason === 'lease-expired') return false;
  if (observation.outcome !== 'content-observed') return false;
  if (!record.acceptedFingerprint || !observation.fingerprint) return false;
  if (record.acceptedFingerprint !== observation.fingerprint) return false;
  if (acceptedNormalizerVersion !== observation.normalizerVersion) return false;
  return true;
}

/**
 * Record that a source could not be observed this run.
 *
 * Counting rather than revoking is the whole point: one failure says something about our access,
 * and only a run of them says something about the source. The threshold is applied by the
 * caller so that the count and the policy stay separable.
 */
export function noteUnobserved(record: PublicationRecord): PublicationRecord {
  return { ...record, unobservedRuns: record.unobservedRuns + 1 };
}

/** Reset the counter after a successful observation. */
export function noteObserved(record: PublicationRecord): PublicationRecord {
  return record.unobservedRuns === 0 ? record : { ...record, unobservedRuns: 0 };
}

/**
 * The state a reader would be shown, at an explicit instant.
 *
 * Lease expiry is evaluated HERE rather than stored, so a record written before a boundary
 * cannot be read after it as though the boundary had not passed. That is what makes the
 * exported build safe for the instant it was built at, and it is why the build must supply its
 * own instant rather than trusting anything in the manifest.
 */
export function safeState(
  record: PublicationRecord,
  dependency: PublicationDependency,
  asOf: string,
): SafeState {
  const base = { contentId: record.contentId, fallback: dependency.fallback };

  if (record.state === 'withdrawn' || record.state === 'historical') {
    return { ...base, state: record.state, reason: record.reason, sourceId: record.sourceId };
  }
  if (record.state === 'awaiting-review' || record.state === 'unavailable') {
    return { ...base, state: record.state, reason: record.reason, sourceId: record.sourceId };
  }
  if (record.state === 'unknown' || !record.lease) {
    return {
      ...base,
      state: 'unknown',
      reason: 'evidence-never-established',
      sourceId: record.sourceId,
    };
  }

  const lease = assessLease(record.lease, asOf);
  return {
    ...base,
    state: lease.state,
    reason: lease.reason,
    sourceId: record.sourceId,
    boundary: lease.boundary,
  };
}

/**
 * The state of a content unit that depends on several sources.
 *
 * `all-required` takes the worst; `any-sufficient` takes the best but only among sources that
 * are actually presentable — a single good source rescues the claim, and no amount of bad ones
 * can. The ordering is explicit so the rule is auditable rather than emergent.
 */
const SEVERITY: Record<PublicationState, number> = {
  withdrawn: 0,
  'awaiting-review': 1,
  unavailable: 2,
  unknown: 3,
  historical: 4,
  'confirmation-expiring': 5,
  confirmed: 6,
};

export function combine(
  states: readonly SafeState[],
  dependency: PublicationDependency,
): SafeState {
  if (states.length === 0) {
    return {
      contentId: dependency.contentId,
      state: 'unknown',
      reason: 'dependency-unsatisfied',
      fallback: dependency.fallback,
    };
  }
  const sorted = [...states].sort((a, b) => SEVERITY[a.state] - SEVERITY[b.state]);
  if (dependency.mode === 'all-required') return sorted[0]!;

  const best = sorted[sorted.length - 1]!;
  return mayPresentAsCurrent(best.state) ? best : sorted[0]!;
}
