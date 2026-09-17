import { dependantsOf } from './dependencies';
import type { PublicationDependency, ReasonCode } from './types';

/**
 * What one changed source does to published content.
 *
 * ---------------------------------------------------------------------------
 * DETERMINISTIC, AND THAT IS THE WHOLE REQUIREMENT
 * ---------------------------------------------------------------------------
 * An impact report is read by a person deciding whether to act, and compared against the
 * previous one to see what moved. If two runs over identical inputs produced different orders
 * or different wording, every diff would be noise and the report would stop being read.
 *
 * So: sorted by content id, no clock, no randomness, no set iteration order relied on.
 */

export interface ImpactEntry {
  sourceId: string;
  contentId: string;
  route: string;
  contentClass: string;
  mode: string;
  fallback: string;
  reason: ReasonCode;
  restorationRequirement: 'human-acceptance' | 'automatic-if-evidence-identical';
  claim: string;
}

export interface ImpactReport {
  /** The sources that changed, sorted. */
  sourceIds: readonly string[];
  entries: readonly ImpactEntry[];
  /** Distinct routes affected, sorted. Useful for a human scanning the blast radius. */
  routes: readonly string[];
  /** Sources that changed but affect nothing published. Not an error — most sources. */
  withoutDependants: readonly string[];
}

/**
 * Which restoration a reason demands.
 *
 * Only the two "we could not see it" reasons permit automatic restoration, and only because
 * restoring there asserts nothing new. Everything that implies the evidence itself moved needs
 * a person.
 */
export function restorationFor(
  reason: ReasonCode,
): 'human-acceptance' | 'automatic-if-evidence-identical' {
  return reason === 'evidence-unavailable-beyond-policy' ||
    reason === 'observation-inconclusive'
    ? 'automatic-if-evidence-identical'
    : 'human-acceptance';
}

/** The blast radius of a set of changed sources. Pure and stable. */
export function impactOf(
  changes: readonly { sourceId: string; reason: ReasonCode }[],
): ImpactReport {
  const entries: ImpactEntry[] = [];
  const withoutDependants: string[] = [];

  for (const change of [...changes].sort((a, b) => a.sourceId.localeCompare(b.sourceId))) {
    const dependants: readonly PublicationDependency[] = dependantsOf(change.sourceId);
    if (dependants.length === 0) {
      withoutDependants.push(change.sourceId);
      continue;
    }
    for (const dependency of dependants) {
      entries.push({
        sourceId: change.sourceId,
        contentId: dependency.contentId,
        route: dependency.route,
        contentClass: dependency.contentClass,
        mode: dependency.mode,
        fallback: dependency.fallback,
        reason: change.reason,
        restorationRequirement: restorationFor(change.reason),
        claim: dependency.claim,
      });
    }
  }

  entries.sort(
    (a, b) => a.sourceId.localeCompare(b.sourceId) || a.contentId.localeCompare(b.contentId),
  );

  return {
    sourceIds: [...new Set(changes.map((c) => c.sourceId))].sort(),
    entries,
    routes: [...new Set(entries.map((e) => e.route))].sort(),
    withoutDependants: [...new Set(withoutDependants)].sort(),
  };
}
