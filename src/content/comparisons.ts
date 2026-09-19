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
/**
 * What a comparison undertakes to cover completely, and what it does not.
 *
 * ---------------------------------------------------------------------------
 * THE SIXTH CONDITION, AND THE HOLE IT FILLS
 * ---------------------------------------------------------------------------
 * The five conditions in the comparison gate all test whether a comparison would be WRONG. None of
 * them tests whether its coverage would MISLEAD BY IMPLICATION — and a comparison is exactly the
 * surface where sparse coverage reads as a claim about which cases matter. Wave 96 declined a
 * candidate on that ground, noted that the ground was not in the gate, and deliberately did not
 * invent a number to fix it.
 *
 * This is the fix, and it is deliberately NOT a number. A row count is arbitrary at the edges,
 * changes meaning as the corpus grows, and fires as a side effect when a page is withdrawn. What
 * matters is not how many rows a comparison has but whether a reader can tell what it is a
 * comparison OF.
 *
 * So a comparison declares the set it covers, covers it completely, and shows the limit where the
 * reader meets it. A two-row comparison of a declared two-member universe is honest. A forty-row
 * comparison that quietly omits five is not.
 *
 * ---------------------------------------------------------------------------
 * WHY `against` IS NOT OPTIONAL
 * ---------------------------------------------------------------------------
 * Declaring a universe in a data field and never showing it is how a rule becomes decorative. The
 * page must state the rows it has AND the larger population a reader should measure them against,
 * because "four systems" means nothing until you know whether it is four out of five or four out
 * of two hundred.
 */
export interface ComparisonUniverse {
  /** The set this comparison undertakes to cover completely, in a reader's words. */
  declared: string;
  /** The larger population a reader should measure that set against. */
  against: string;
  /**
   * Members of the declared universe that are deliberately absent, each with a reason.
   *
   * An absentee is not an exemption. It is a member of the universe that cannot be given a row
   * honestly, named so that a reader meets the same gap the editor did.
   */
  absentees: readonly { slug: string; reason: string }[];
}

export interface Comparison {
  slug: string;
  title: string;
  question: string;
  summary: string;
  status: ContentStatus;
  review: ReviewStatus;
  updatedOn: string;
  factsVerifiedOn: string;
  /** Condition 6. Required of every published comparison. */
  universe: ComparisonUniverse;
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
    universe: {
      declared:
        'every jurisdiction whose policing structure this platform has established from primary sources — which is more than the jurisdictions that have a dossier here',
      against:
        'roughly two hundred states, of which this platform describes a fraction; a row means the structure was researched, not that the system is important',
      /*
       * EMPTY, AND THE EMPTINESS IS A RESULT RATHER THAN A DEFAULT. Northern Ireland was the one
       * declared absentee, on the ground that section 32 of the Police (Northern Ireland) Act 2000
       * states a constable's general duty and nothing about how the service is constituted. That
       * was true of section 32 and stopped being the whole picture when sections 1, 2, 3 and 33
       * were read: the jurisdiction now has a row resting on what constitutes the body.
       *
       * The entry was left here after the row was added, so the coverage disclosure told readers a
       * jurisdiction was absent while the table showed it. A comparison whose declared universe
       * contradicts its own rows is the exact failure condition 6 exists to prevent, and it was
       * found by auditing the six conditions against live data rather than by a guard.
       */
      absentees: [],
    },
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
    universe: {
      declared: 'every country dossier published on this platform',
      against:
        'roughly two hundred states; this comparison is complete over what is published here and is not a survey of the world',
      absentees: [],
    },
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
    universe: {
      declared: 'every country dossier that publishes an oversight module',
      against:
        'the thirty-six dossiers published here, of which one defers oversight, and roughly two hundred states beyond them',
      absentees: [
        {
          slug: 'ukraine',
          reason:
            'The Ukrainian oversight module is deferred: no body that oversees the police there has been established from a source this platform has read, so there is nothing to compare rather than nothing to say.',
        },
      ],
    },
  },
  {
    slug: 'who-guards-the-border',
    title: 'Who guards the border',
    question:
      'What kind of body guards a border — and who decides who may stay once it is crossed?',
    summary:
      'Five systems against seven structural questions. A body corporate, an agency established in a department, a force within a department, a federal police force, and a component of the armed forces — five different things wearing one English phrase, with the immigration function in a different place in each.',
    status: 'published',
    review: 'fact-checked',
    updatedOn: '2026-09-19',
    factsVerifiedOn: '2026-09-19',
    universe: {
      declared:
        'every country dossier that publishes a border-and-customs module — those whose border arrangements this platform has established from primary sources',
      against:
        'the thirty-six dossiers published here, of which thirty still defer this module, and roughly two hundred states beyond them; this many rows is a statement about what has been researched, not about which borders matter',
      absentees: [
        {
          slug: 'france',
          reason:
            'Declined on access rather than on judgement, and re-checked once since, with the same result: the statutory route and the two ministry routes to the body that performs border checks all refuse an automated request at their own host roots. A French row would have described the border with its principal body missing.',
        },
        {
          slug: 'austria',
          reason:
            'The national legal-information system was unreachable throughout that reading, answering with a server error at its own root. Nothing was read, so nothing is claimed; the candidate is unfinished rather than refused.',
        },
        {
          slug: 'belgium',
          reason:
            'Both routes refused on that reading — the consolidated-legislation service with a server error and the police portal with a refusal. No Belgian body could be described from its own primary source.',
        },
        {
          slug: 'italy',
          reason:
            'Reachable and unfinished. The official resolver serves the founding statute of the Polizia di Stato, but the customs, maritime and immigration allocations were not read, and a row built on part of the arrangement would have implied the rest.',
        },
      ],
    },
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
