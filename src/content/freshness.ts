import type { SourceRecord, SourceVolatility } from './types';
import { SOURCES } from './sources';

/**
 * Recruitment freshness: what to re-verify next, and why.
 *
 * ---------------------------------------------------------------------------
 * THE PROBLEM THIS EXISTS TO SOLVE
 * ---------------------------------------------------------------------------
 * Waves 36–40 ended with a recommendation in the report: scale before freshness produces
 * exactly the stale directory the programme forbids. Nothing on the site had a re-verification
 * schedule. Every source carried a `verifiedOn` date and nothing did anything with it.
 *
 * So this is deliberately the FIRST wave of the programme, and Waves 42–45 depend on it.
 *
 * ---------------------------------------------------------------------------
 * THE DETERMINISM RULE, WHICH IS THE HARD PART
 * ---------------------------------------------------------------------------
 * A freshness system whose tests fail because the clock moved overnight is worse than none: it
 * trains everyone to ignore a red branch. So the split here is absolute.
 *
 *   - `reviewPriority()` is PURE. It takes an explicit as-of date and returns a tier. Tests
 *     call it with frozen dates and assert exact tiers, so an unchanged commit gives the same
 *     answer in 2026 and in 2030.
 *   - `scripts/freshness-audit.mjs` is the MAINTENANCE command. It defaults to today's UTC
 *     date, prints a queue, and is not part of the test gate.
 *
 * No test asserts "nothing is overdue". That assertion would be true today and false in
 * ninety days for reasons having nothing to do with the commit under test. What the tests
 * assert instead is time-independent: that every recruitment source is classified, that a
 * campaign source names its anchor, and that the function returns the documented tier for a
 * given (volatility, age, health).
 */

/**
 * The review tiers. Ordered most urgent first; the order is meaningful and is tested.
 *
 * Deliberately tiers rather than a numeric score. A score invites tuning until the queue looks
 * comfortable, and nobody can say afterwards what a 7.2 meant. A tier is either right or
 * arguable, and the argument is about the rule rather than about the arithmetic.
 */
export const REVIEW_TIERS = ['overdue', 'due', 'scheduled', 'unclassified'] as const;
export type ReviewTier = (typeof REVIEW_TIERS)[number];

/**
 * How long a source of each volatility stays fresh, in days.
 *
 * These are editorial judgements, not measurements, and they are stated here rather than
 * buried in a condition so that changing one is a visible decision.
 *
 *   - `campaign` at 60 days: a recruitment competition can open and close inside a quarter.
 *   - `procedural` at 365 days: entry routes and training lengths change with policy cycles.
 *   - `structural` at 1095 days: who recruits changes when a statute changes.
 */
export const FRESHNESS_WINDOW_DAYS: Record<SourceVolatility, number> = {
  campaign: 60,
  procedural: 365,
  structural: 1095,
};

/** Whole days between two ISO dates. Negative when `verified` is in the future. */
export function daysBetween(verified: string, asOf: string): number {
  const a = Date.UTC(
    Number(verified.slice(0, 4)),
    Number(verified.slice(5, 7)) - 1,
    Number(verified.slice(8, 10)),
  );
  const b = Date.UTC(
    Number(asOf.slice(0, 4)),
    Number(asOf.slice(5, 7)) - 1,
    Number(asOf.slice(8, 10)),
  );
  return Math.round((b - a) / 86_400_000);
}

export interface ReviewAssessment {
  tier: ReviewTier;
  /** The single reason that decided the tier. One reason, so it can be acted on. */
  reason: string;
  ageDays: number;
  windowDays?: number;
}

/**
 * What to re-verify, and why — for one source, as of one explicit date.
 *
 * The rules, in the order they are applied. The first that matches decides, so the reason
 * returned is always the most urgent one rather than a list.
 *
 *   1. No volatility classification  -> `unclassified`. It cannot be scheduled.
 *   2. Health is not `healthy`       -> `overdue`. A URL that does not resolve to the cited
 *                                      document cannot support a current claim, whatever its age.
 *   3. Verified in the future        -> `overdue`. A future date is a data error, not freshness.
 *   4. Age beyond the window         -> `overdue`.
 *   5. Age beyond half the window    -> `due`.
 *   6. Otherwise                     -> `scheduled`.
 */
export function reviewPriority(source: SourceRecord, asOf: string): ReviewAssessment {
  const verified = source.verifiedOn ?? source.accessedOn;
  const ageDays = verified ? daysBetween(verified, asOf) : Number.POSITIVE_INFINITY;

  if (!source.volatility) {
    return { tier: 'unclassified', reason: 'no volatility classification', ageDays };
  }

  const windowDays = FRESHNESS_WINDOW_DAYS[source.volatility];

  if (source.health && source.health !== 'healthy') {
    return {
      tier: 'overdue',
      reason: `source health is ${source.health}`,
      ageDays,
      windowDays,
    };
  }
  if (!verified) {
    return { tier: 'overdue', reason: 'no verification date', ageDays, windowDays };
  }
  if (ageDays < 0) {
    return {
      tier: 'overdue',
      reason: 'verification date is in the future',
      ageDays,
      windowDays,
    };
  }
  if (ageDays > windowDays) {
    return {
      tier: 'overdue',
      reason: `${source.volatility} source is ${ageDays} days old, window is ${windowDays}`,
      ageDays,
      windowDays,
    };
  }
  if (ageDays > windowDays / 2) {
    return {
      tier: 'due',
      reason: `${source.volatility} source is past half its ${windowDays}-day window`,
      ageDays,
      windowDays,
    };
  }
  return {
    tier: 'scheduled',
    reason: `within the ${windowDays}-day window`,
    ageDays,
    windowDays,
  };
}

/** Every source carrying a volatility classification. */
export const CLASSIFIED_SOURCES: readonly SourceRecord[] = SOURCES.filter((s) => s.volatility);

/**
 * The review queue for a given date, most urgent first, then oldest first.
 *
 * Callers must pass `asOf` explicitly. There is no default: a function that silently reads the
 * clock is the one that ends up inside a test.
 */
export function reviewQueue(
  asOf: string,
  sources: readonly SourceRecord[] = CLASSIFIED_SOURCES,
): { source: SourceRecord; assessment: ReviewAssessment }[] {
  const order: Record<ReviewTier, number> = {
    overdue: 0,
    due: 1,
    scheduled: 2,
    unclassified: 3,
  };
  return sources
    .map((source) => ({ source, assessment: reviewPriority(source, asOf) }))
    .sort(
      (a, b) =>
        order[a.assessment.tier] - order[b.assessment.tier] ||
        b.assessment.ageDays - a.assessment.ageDays ||
        a.source.id.localeCompare(b.source.id),
    );
}

/**
 * "September 2026" — month precision for the reader.
 *
 * Month rather than day, deliberately. A day-precise date on a static page invites the reader
 * to read it as currency ("checked on the 6th") when what it records is when a person last
 * read the source. Month precision is the honest resolution, and it cannot drift into looking
 * like "updated today".
 */
export function verifiedMonth(iso: string): string {
  const MONTHS = [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
  ];
  return `${MONTHS[Number(iso.slice(5, 7)) - 1]} ${iso.slice(0, 4)}`;
}
