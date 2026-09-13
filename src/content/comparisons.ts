import type { ContentStatus, ReviewStatus } from './types';

/**
 * Published comparisons.
 *
 * `/comparisons` has existed since early in the project as a policy page: it stated that no
 * comparison had been published, and set out the rules one would have to satisfy — compare
 * functions rather than names, treat equivalence as a claim requiring a source, and so on.
 * Wave 38 publishes the first comparison that meets them.
 *
 * The registry is deliberately tiny. A comparison is the most error-prone thing this platform
 * does, and the shape of this file should make it obvious that comparisons are rare and
 * expensive rather than a template to be filled in per topic.
 */
export interface Comparison {
  slug: string;
  title: string;
  question: string;
  summary: string;
  status: ContentStatus;
  review: ReviewStatus;
  updatedOn: string;
  factsVerifiedOn: string;
}

export const COMPARISONS: readonly Comparison[] = [
  {
    slug: 'who-polices-what',
    title: 'Who polices what',
    question: 'Is policing national, federal, regional or local — and where?',
    summary:
      'Thirty systems against five structural questions, with every answer sourced and every unresearched cell left visibly empty. No score, no ranking, and no country compared for quality.',
    status: 'published',
    review: 'fact-checked',
    updatedOn: '2026-09-13',
    factsVerifiedOn: '2026-09-13',
  },
];

export const PUBLISHED_COMPARISONS: readonly Comparison[] = COMPARISONS.filter(
  (c) => c.status === 'published',
);

export function getComparison(slug: string): Comparison | undefined {
  return PUBLISHED_COMPARISONS.find((c) => c.slug === slug);
}

export function comparisonPath(comparison: Comparison): string {
  return `/comparisons/${comparison.slug}`;
}
