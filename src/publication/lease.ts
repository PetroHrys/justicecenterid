import { daysBetween } from '../content/freshness';
import type { AcceptedEvidence, EvidenceLease, PublicationState, ReasonCode } from './types';
import { LEASE_DAYS, LEASE_WARNING_FRACTION, MAX_LEASE_DAYS, POLICY_VERSION } from './types';

/**
 * Evidence leases: the right to keep saying something, for a bounded time.
 *
 * ---------------------------------------------------------------------------
 * WHY A LEASE AND NOT A REVIEW DATE
 * ---------------------------------------------------------------------------
 * The freshness model already answers "when should someone re-read this". A lease answers a
 * different and stricter question: **how long may the site keep presenting the claim as
 * current** if nobody does. The two must not be the same number, and the lease must be the
 * shorter one — otherwise the review queue would be asking an editor to re-read something the
 * site had already stopped vouching for, which is the wrong way round.
 *
 * ---------------------------------------------------------------------------
 * THERE IS NO PERMANENT LEASE
 * ---------------------------------------------------------------------------
 * `expiresOn` is required, not optional, and `leaseFor` clamps every duration to
 * `MAX_LEASE_DAYS`. A permanent lease is indistinguishable from having no lease at all, and the
 * absence of an `Infinity` escape hatch is what stops one being introduced by a policy edit.
 *
 * Pure. Every function takes its instants as arguments; nothing here reads a clock.
 */

/** Add whole days to an ISO date, in UTC. */
export function addDays(iso: string, days: number): string {
  const at = Date.UTC(
    Number(iso.slice(0, 4)),
    Number(iso.slice(5, 7)) - 1,
    Number(iso.slice(8, 10)),
  );
  return new Date(at + days * 86_400_000).toISOString().slice(0, 10);
}

/** The lease duration for a volatility class, clamped. Unknown classes get the shortest. */
export function leaseDaysFor(volatility: string): number {
  const days = LEASE_DAYS[volatility] ?? Math.min(...Object.values(LEASE_DAYS));
  return Math.min(days, MAX_LEASE_DAYS);
}

/**
 * Issue a lease from accepted evidence.
 *
 * Takes `AcceptedEvidence` — a record that only an editorial acceptance produces. There is no
 * overload taking an observation, which is the structural reason an observation cannot mint a
 * lease.
 */
export function leaseFor(evidence: AcceptedEvidence, contentId: string): EvidenceLease {
  const leaseDays = leaseDaysFor(evidence.volatility);
  return {
    sourceId: evidence.sourceId,
    contentId,
    confirmedOn: evidence.acceptedOn,
    expiresOn: addDays(evidence.acceptedOn, leaseDays),
    warnsFrom: addDays(evidence.acceptedOn, Math.floor(leaseDays * LEASE_WARNING_FRACTION)),
    policyVersion: POLICY_VERSION,
    leaseDays,
  };
}

export interface LeaseAssessment {
  state: Extract<PublicationState, 'confirmed' | 'confirmation-expiring' | 'unavailable'>;
  reason: ReasonCode;
  /** The boundary a reader would be shown. */
  boundary: string;
  /** Whole days remaining. Negative once expired. */
  daysRemaining: number;
}

/**
 * Where a lease stands at an explicit instant.
 *
 * An expired lease yields `unavailable` with `lease-expired`, NOT `awaiting-review`. The
 * difference matters editorially: nothing is known to have changed, we have simply stopped
 * being entitled to vouch for it, and telling a reader "under review" would imply a finding
 * that does not exist.
 */
export function assessLease(lease: EvidenceLease, asOf: string): LeaseAssessment {
  const daysRemaining = daysBetween(asOf, lease.expiresOn);

  if (daysRemaining < 0) {
    return {
      state: 'unavailable',
      reason: 'lease-expired',
      boundary: lease.expiresOn,
      daysRemaining,
    };
  }
  if (daysBetween(lease.warnsFrom, asOf) >= 0) {
    return {
      state: 'confirmation-expiring',
      reason: 'lease-warning-boundary',
      boundary: lease.expiresOn,
      daysRemaining,
    };
  }
  return {
    state: 'confirmed',
    reason: 'lease-active',
    boundary: lease.expiresOn,
    daysRemaining,
  };
}

/**
 * Whether an observation may renew a lease WITHOUT a human.
 *
 * The narrow automatic-recovery door, and it is deliberately hard to walk through. Every one of
 * these must hold:
 *
 *   - the observation actually observed content (not blocked, not timed out, not a redirect
 *     we could not follow);
 *   - the fingerprint is byte-identical to the accepted one;
 *   - the normalizer version matches, so the two digests are comparable at all;
 *   - the destination has not moved.
 *
 * If all four hold, then by construction NO EVIDENCE CHANGED, and extending the lease asserts
 * nothing new. Anything else — including a *better* looking page — requires a person.
 */
export function mayAutoRenew(
  accepted: AcceptedEvidence,
  observation: {
    outcome: string;
    fingerprint?: string;
    normalizerVersion?: string;
    requestedUrl?: string;
    finalUrl?: string;
    scopeOutcome?: string;
    scopeIdentity?: string;
    currencyDigest?: string;
  },
): boolean {
  if (observation.outcome !== 'content-observed') return false;
  /*
   * A resolved evidence scope, not merely a successful request (Wave 66).
   *
   * `content-observed` says a document arrived. It does not say the region supporting the
   * citation was in it, and renewing a lease on a document whose evidence has gone is exactly
   * the silent trust extension this rule exists to prevent. Observations from before scopes
   * existed carry no outcome here and are unaffected; an observation that recorded a FAILED
   * resolution can never pass.
   */
  if (observation.scopeOutcome !== undefined && observation.scopeOutcome !== 'scope-found') {
    return false;
  }
  if (!accepted.fingerprint || !observation.fingerprint) return false;
  if (accepted.fingerprint !== observation.fingerprint) return false;
  if (accepted.normalizerVersion !== observation.normalizerVersion) return false;
  if (observation.finalUrl && observation.finalUrl !== observation.requestedUrl) return false;
  /*
   * Wave 133. Identical evidence with a different currency signal means an amendment to the cited
   * provision has been recorded, applied elsewhere, withdrawn or re-dated. The evidence has not
   * changed, so nothing revokes — but extending trust without a person reading what is pending is
   * exactly the silent renewal this function exists to refuse.
   */
  if (accepted.currencyDigest !== observation.currencyDigest) return false;
  return true;
}

/**
 * Renew a lease from an identical observation.
 *
 * Returns the ORIGINAL lease unchanged when renewal is not permitted, so a caller that ignores
 * `mayAutoRenew` still cannot extend anything by accident. The safe answer is the default.
 */
export function renewLease(
  lease: EvidenceLease,
  accepted: AcceptedEvidence,
  observation: Parameters<typeof mayAutoRenew>[1],
  observedOn: string,
): EvidenceLease {
  if (!mayAutoRenew(accepted, observation)) return lease;
  const leaseDays = leaseDaysFor(accepted.volatility);
  return {
    ...lease,
    confirmedOn: observedOn,
    expiresOn: addDays(observedOn, leaseDays),
    warnsFrom: addDays(observedOn, Math.floor(leaseDays * LEASE_WARNING_FRACTION)),
    policyVersion: POLICY_VERSION,
    leaseDays,
  };
}
