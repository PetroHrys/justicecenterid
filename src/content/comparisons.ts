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
 *
 * Wave 72 adds the second. The test it had to pass was not "is this interesting" but "does one
 * English word cover institutions that are not the same thing, and does the corpus already
 * establish the differences from primary sources". A comparison that needs new research to fill
 * its cells is a research programme wearing a table's clothes, and this registry is not where
 * one gets started.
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
  {
    /*
     * The second, and the first test of whether the registry above is a policy or a habit.
     *
     * It earns its place on the same ground the first one did: a single English word covers
     * arrangements that are not the same institution. It costs almost nothing in new research,
     * because every cell restates a claim already published in a prosecution module, citing the
     * source that module cites — which is the only kind of comparison this platform can add
     * cheaply without adding risk.
     */
    slug: 'who-prosecutes',
    title: 'Who prosecutes, and where they sit',
    question:
      'Is the prosecution service part of the judiciary, under a ministry, or on its own constitutional footing — and where?',
    summary:
      'Thirty-two systems against five structural questions about the prosecution service, with every answer restating a sourced claim from that country’s prosecution page. No independence score, no ranking, and the most contested questions left visibly unanswered.',
    status: 'published',
    review: 'fact-checked',
    updatedOn: '2026-09-18',
    factsVerifiedOn: '2026-09-18',
  },
  {
    /*
     * The third, and the first one whose most useful column is about REACH rather than about an
     * institution. Eight oversight modules had been deferred and seven gave the same reason:
     * oversight in that country is not national. Once a quarter of the corpus says so, a
     * comparison that asked only whether a body exists would answer yes for a federal inspector
     * general and yes for a national ombudsman, and present them as the same answer.
     *
     * It meets the registry rule the same way the second did: no new research. Every filled cell
     * restates a claim already published in that country’s oversight page, citing a source that
     * page cites — and where the page reached a body through secondary reading, the cell is left
     * empty rather than laundered.
     */
    slug: 'who-watches',
    title: 'Who watches the justice system, and how far they reach',
    question:
      'Is there a body outside the police that takes complaints about it, an ombudsman over the administration, a council governing the judiciary — and does any of it cover the whole country?',
    summary:
      'Thirty-two systems against four structural questions about oversight, including how far each arrangement actually reaches. Every filled answer restates a sourced claim from that country’s oversight page, and the empty cells distinguish what was never researched from what was researched and not found.',
    status: 'published',
    review: 'fact-checked',
    updatedOn: '2026-09-18',
    factsVerifiedOn: '2026-09-18',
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
