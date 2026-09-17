import { PUBLICATION_DEPENDENCIES } from './dependencies';
import { assessLease, leaseFor } from './lease';
import { combine, safeState, unknownRecord } from './state';
import type { PublicationRecord } from './state';
import type { ManifestEntry, ManifestPosture } from './manifest';
import type { AcceptedEvidence, PublicationDependency, SafeState } from './types';

/**
 * The build-time resolution: from evidence to what a reader may be shown.
 *
 * ---------------------------------------------------------------------------
 * MISSING IS NOT THE SAME AS CORRUPT, AND CONFLATING THEM FAILS BOTH WAYS
 * ---------------------------------------------------------------------------
 * A manifest that is absent means Tier 2 has nothing to say — no revocations are known.
 * Treating that as "everything is revoked" would put a caution notice on thirty pages
 * permanently on every clean checkout, which is self-harm dressed as caution, and the notices
 * would stop meaning anything within a week.
 *
 * A manifest that EXISTS and cannot be trusted is a different matter. It might have been
 * hiding revocations. There the posture is `degrade`, and every declared dependant renders in
 * its fallback state.
 *
 * Both cases are safe, and they are safe for different reasons — which is why the lease is the
 * primary guarantee. Leases run regardless of posture. A build with no manifest at all still
 * refuses to present an expired claim as current, because `assessLease` is evaluated against
 * the build instant and not against anything stored.
 *
 * Pure. `asOf` is a parameter, so the same inputs give the same output forever.
 */

export interface ResolveInput {
  /** Evidence an editor accepted, by source id. */
  accepted: ReadonlyMap<string, AcceptedEvidence>;
  /** Revocations from a usable manifest. Empty when the posture is `degrade`. */
  revocations: readonly ManifestEntry[];
  posture: ManifestPosture;
  /** The instant the build is reasoning about. */
  asOf: string;
  dependencies?: readonly PublicationDependency[];
}

/** One content unit's resolved state, with everything a renderer needs. */
export interface ResolvedContent extends SafeState {
  route: string;
  contentClass: string;
  /** True only when the reader may be shown an unqualified current claim. */
  presentable: boolean;
}

function recordFor(
  dependency: PublicationDependency,
  sourceId: string,
  input: ResolveInput,
): PublicationRecord {
  const base = unknownRecord(dependency.contentId, sourceId);
  const accepted = input.accepted.get(sourceId);
  if (!accepted) return base;

  /*
   * The lease is DERIVED from the acceptance rather than stored, so a lease cannot outlive the
   * acceptance that justified it and cannot be extended by editing a stored expiry.
   */
  return {
    ...base,
    state: 'confirmed',
    reason: 'editor-accepted',
    acceptedFingerprint: accepted.fingerprint,
    lease: leaseFor(accepted, dependency.contentId),
  };
}

/**
 * Resolve every declared dependency to a safe state.
 *
 * Order of authority, strongest first:
 *
 *   1. `degrade` posture — the manifest could not be trusted, so nothing is presentable.
 *   2. A revocation naming this content — automation withdrew it.
 *   3. The lease — expired evidence is not presentable however healthy the source looks.
 *   4. Otherwise, the accepted state.
 *
 * Revocation outranks the lease because a revoked claim must not become presentable again just
 * because its lease happens to have time left.
 */
export function resolveAll(input: ResolveInput): Map<string, ResolvedContent> {
  const dependencies = input.dependencies ?? PUBLICATION_DEPENDENCIES;
  const revoked = new Map<string, ManifestEntry>();
  for (const entry of input.revocations) revoked.set(entry.contentId, entry);

  const out = new Map<string, ResolvedContent>();

  for (const dependency of dependencies) {
    let resolved: SafeState;

    if (input.posture === 'degrade') {
      resolved = {
        contentId: dependency.contentId,
        state: 'awaiting-review',
        reason: 'manifest-unusable',
        fallback: dependency.fallback,
      };
    } else {
      const revocation = revoked.get(dependency.contentId);
      if (revocation) {
        resolved = {
          contentId: dependency.contentId,
          state: revocation.state,
          reason: revocation.reason,
          sourceId: revocation.sourceId,
          fallback: dependency.fallback,
        };
      } else {
        const perSource = dependency.sourceIds.map((sourceId) =>
          safeState(recordFor(dependency, sourceId, input), dependency, input.asOf),
        );
        resolved = combine(perSource, dependency);
      }
    }

    out.set(dependency.contentId, {
      ...resolved,
      route: dependency.route,
      contentClass: dependency.contentClass,
      presentable: resolved.state === 'confirmed' || resolved.state === 'confirmation-expiring',
    });
  }

  return out;
}

/**
 * The boundary a reader would be shown for a content unit, when there is one.
 *
 * Returned as a plain ISO date so the renderer can format it at month precision, matching the
 * resolution the rest of this platform uses for dates a person produced.
 */
export function boundaryFor(
  contentId: string,
  input: ResolveInput,
  dependencies: readonly PublicationDependency[] = PUBLICATION_DEPENDENCIES,
): string | undefined {
  const dependency = dependencies.find((d) => d.contentId === contentId);
  if (!dependency) return undefined;
  const leases = dependency.sourceIds
    .map((sourceId) => input.accepted.get(sourceId))
    .filter((accepted): accepted is AcceptedEvidence => Boolean(accepted))
    .map((accepted) => leaseFor(accepted, contentId));
  if (leases.length === 0) return undefined;
  /* The earliest boundary governs: the claim stops being wholly current when its first
     supporting confirmation lapses. */
  return leases.map((lease) => assessLease(lease, input.asOf).boundary).sort()[0];
}
