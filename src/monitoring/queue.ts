import type { SourceRecord } from '../content/types';
import { reviewPriority } from '../content/freshness';
import type { ChangeAssessment } from './history';
import { needsReview } from './history';
import type { MonitoringPolicy, Observation } from './types';
import { OUTCOME_SEVERITY } from './types';

/**
 * The editorial review queue: what a person should look at, why, and in what order.
 *
 * ---------------------------------------------------------------------------
 * URGENCY IS NOT SEVERITY, AND CONFLATING THEM MAKES THE QUEUE USELESS
 * ---------------------------------------------------------------------------
 * A campaign source three weeks past its window is URGENT and nothing is wrong with it. A
 * structural source returning 404 is SEVERE and could sit for a month without harm. Sorting
 * those two together by a single number produces an order nobody can defend, and the usual
 * response is to stop reading the queue.
 *
 * So each entry carries both, they are sorted lexicographically by severity and then urgency,
 * and both are named rather than scored.
 *
 * ---------------------------------------------------------------------------
 * NO SCORE
 * ---------------------------------------------------------------------------
 * A number invites tuning until the queue looks comfortable, and afterwards nobody can say what
 * a 7.2 meant. Wave 41 made the same choice for review tiers and the reasoning holds here: a
 * named band is either right or arguable, and the argument is about the rule.
 *
 * Pure. `asOf` is a parameter, so the same inputs give the same queue forever.
 */

/** How bad it is if this is true. */
export const SEVERITIES = ['broken', 'changed', 'blocked', 'none'] as const;
export type Severity = (typeof SEVERITIES)[number];

/** How soon somebody should look. */
export const URGENCIES = ['now', 'soon', 'scheduled', 'none'] as const;
export type Urgency = (typeof URGENCIES)[number];

const SEVERITY_ORDER: Record<Severity, number> = { broken: 0, changed: 1, blocked: 2, none: 3 };
const URGENCY_ORDER: Record<Urgency, number> = { now: 0, soon: 1, scheduled: 2, none: 3 };

export interface QueueEntry {
  sourceId: string;
  severity: Severity;
  urgency: Urgency;
  /**
   * Why this is here, in one sentence naming the evidence. Never a score, never a category
   * name on its own — a queue entry a person cannot act on without opening three files is a
   * queue entry they will skip.
   */
  reason: string;
  /** What to do about it. */
  action: string;
  /** The freshness tier from the review model, carried so the two systems can be reconciled. */
  reviewTier: string;
  /** Present when an observation contributed. */
  outcome?: Observation['outcome'];
  changeClass?: ChangeAssessment['class'];
  finalUrl?: string;
}

export interface QueueInput {
  source: SourceRecord;
  policy?: MonitoringPolicy;
  observation?: Observation;
  change?: ChangeAssessment;
}

/**
 * One source's place in the queue.
 *
 * The rules are applied in order and the FIRST match decides, so the reason returned is always
 * the most serious one rather than a list. That ordering is the whole editorial argument:
 *
 *   1. The document is gone, or a redirect went somewhere it must not.
 *   2. The document changed.
 *   3. Freshness says it is overdue or due.
 *   4. We could not look. That is real, and it is the least actionable of the four.
 */
export function assess(input: QueueInput, asOf: string): QueueEntry | undefined {
  const { source, observation, change } = input;
  const freshness = reviewPriority(source, asOf);
  const base = {
    sourceId: source.id,
    reviewTier: freshness.tier,
    ...(observation ? { outcome: observation.outcome } : {}),
    ...(change ? { changeClass: change.class } : {}),
    ...(observation?.finalUrl ? { finalUrl: observation.finalUrl } : {}),
  };

  /* 1. Broken. */
  if (observation?.outcome === 'not-found') {
    return {
      ...base,
      severity: 'broken',
      urgency: 'now',
      reason: `the URL returned ${observation.status ?? 'a not-found status'} — the document is not there any more`,
      action: 'Find the replacement, content-confirm it, and update the source record.',
    };
  }
  if (observation?.outcome === 'rejected-unsafe-url') {
    return {
      ...base,
      severity: 'broken',
      urgency: 'now',
      reason: `a redirect target failed the safety policy (${observation.diagnostic ?? 'unsafe'})`,
      action:
        'Read the redirect chain before anything else. A government URL redirecting to a private address is not a routine fix.',
    };
  }
  if (observation?.outcome === 'unreachable') {
    return {
      ...base,
      severity: 'broken',
      urgency: 'soon',
      reason: `the host did not serve the document (${observation.diagnostic ?? 'unreachable'})`,
      action:
        'One run is usually nothing. Three consecutive runs is a finding — check the publisher.',
    };
  }

  /* 2. Changed. */
  if (change && needsReview(change.class)) {
    return {
      ...base,
      severity: 'changed',
      urgency: 'soon',
      reason: change.reason,
      action:
        'Read the page against the source note. If the cited facts still hold, accept the new state; if they do not, this is editorial work.',
    };
  }

  /* 3. Stale by the freshness model. */
  if (freshness.tier === 'overdue') {
    return {
      ...base,
      severity: source.health && source.health !== 'healthy' ? 'changed' : 'none',
      urgency: 'now',
      reason: freshness.reason,
      action: 'Re-read the source and update verifiedOn. An observation is not a verification.',
    };
  }
  if (freshness.tier === 'due') {
    return {
      ...base,
      severity: 'none',
      urgency: 'soon',
      reason: freshness.reason,
      action: 'Schedule a re-read before the window closes.',
    };
  }
  if (freshness.tier === 'unclassified') {
    return {
      ...base,
      severity: 'none',
      urgency: 'soon',
      reason: 'no volatility classification, so this source is in no review schedule at all',
      action: 'Classify it as structural, procedural or campaign.',
    };
  }

  /*
   * 4. We could not look.
   *
   * Last, and `blocked` rather than `broken`, because it says something about our access and
   * nothing about the document. It is in the queue at all only so that a host blocking us
   * every week becomes visible as a standing limitation rather than as recurring noise.
   */
  if (observation && OUTCOME_SEVERITY[observation.outcome] === 'inconclusive') {
    return {
      ...base,
      severity: 'blocked',
      urgency: 'scheduled',
      reason: `we could not observe it (${observation.outcome}) — this says nothing about the document`,
      action:
        'Ignore a one-off. If the same host is inconclusive three runs running, record it in KNOWN_ACCESS_LIMITATIONS.',
    };
  }

  return undefined;
}

/**
 * The queue, ordered and deduplicated.
 *
 * ONE ENTRY PER SOURCE, always. A source that is simultaneously 404, overdue and blocked is one
 * problem to a person, and listing it three times is how a queue of forty real items becomes a
 * queue of a hundred and twenty that nobody finishes.
 */
export function buildQueue(inputs: readonly QueueInput[], asOf: string): QueueEntry[] {
  const byId = new Map<string, QueueEntry>();
  for (const input of inputs) {
    const entry = assess(input, asOf);
    if (!entry) continue;
    const existing = byId.get(entry.sourceId);
    if (!existing || SEVERITY_ORDER[entry.severity] < SEVERITY_ORDER[existing.severity]) {
      byId.set(entry.sourceId, entry);
    }
  }
  return [...byId.values()].sort(
    (a, b) =>
      SEVERITY_ORDER[a.severity] - SEVERITY_ORDER[b.severity] ||
      URGENCY_ORDER[a.urgency] - URGENCY_ORDER[b.urgency] ||
      a.sourceId.localeCompare(b.sourceId),
  );
}

/** Counts by severity, for a summary line. */
export function queueSummary(entries: readonly QueueEntry[]): Record<Severity, number> {
  const summary: Record<Severity, number> = { broken: 0, changed: 0, blocked: 0, none: 0 };
  for (const entry of entries) summary[entry.severity] += 1;
  return summary;
}
