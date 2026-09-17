import type { SectionId } from './types';
import { ROUTED_POLICE_INSTITUTIONS } from './police-institutions';
import { ROUTED_TRAINING_INSTITUTIONS } from './training-institutions';
import { ROUTED_RANK_SYSTEMS } from './rank-systems';
import { ROUTED_HERITAGE_INSTITUTIONS } from './heritage-institutions';
import { RECRUITMENT_DESTINATIONS } from './recruitment-destinations';
import { POLICING_STRUCTURES } from './policing-structures';
import { PUBLISHED_COMPARISONS, comparisonPath } from './comparisons';

/**
 * The entity families a knowledge section can send a reader to.
 *
 * ---------------------------------------------------------------------------
 * THE PROBLEM THIS SOLVES, MEASURED RATHER THAN ASSUMED
 * ---------------------------------------------------------------------------
 * Waves 36 to 39 added four route families and 90 pages. A crawl of the exported site at the
 * start of Wave 40 found that every rank page and every heritage page had exactly ONE inbound
 * link from outside its own family: its own hub. The hubs themselves were reachable from every
 * page, because they are in the footer — which is site chrome, not discovery.
 *
 * A reader arriving at /law-enforcement, the section these families belong to, was told
 * nothing about any of them.
 *
 * ---------------------------------------------------------------------------
 * WHY A REGISTRY RATHER THAN MARKUP
 * ---------------------------------------------------------------------------
 * The counts are derived from the registries, so a family that grows says so and a family that
 * empties disappears rather than advertising nothing. Hand-written markup would have been
 * quicker and would have gone stale on the next wave.
 */
export interface EntityFamily {
  /** The section whose readers should be offered this family. */
  section: SectionId;
  path: string;
  title: string;
  /** What question it answers, in the reader's words. */
  question: string;
  description: string;
  /** How many pages are in it. Derived, never written down. */
  count: number;
  /** What the count counts. */
  countLabel: string;
}

export function entityFamiliesForSection(section: SectionId): EntityFamily[] {
  const families: EntityFamily[] = [
    {
      section: 'law-enforcement',
      path: '/police-organisations',
      title: 'Police organisations',
      question: 'What police organisations exist, and what is each one?',
      description:
        'Named police organisations with their level of government, what they cover, who they answer to, and the official source each fact was checked against.',
      count: ROUTED_POLICE_INSTITUTIONS.length,
      countLabel: 'organisations',
    },
    {
      section: 'law-enforcement',
      path: '/police-training-institutions',
      title: 'Police training institutions',
      question: 'Which bodies train police officers, and what is each one?',
      description:
        'Named training institutions with who runs each one, what kind of training it provides, whether it awards degrees, and — explicitly — whether it recruits. Most do not.',
      count: ROUTED_TRAINING_INSTITUTIONS.length,
      countLabel: 'institutions',
    },
    {
      section: 'law-enforcement',
      path: '/police-ranks',
      title: 'Police ranks',
      question: 'How do police ranks work — and do they mean the same thing anywhere else?',
      description:
        'Rank structures one system at a time, including the systems that have no rank ladder at all. No equivalence tables, because none would be true.',
      count: ROUTED_RANK_SYSTEMS.length,
      countLabel: 'systems',
    },
    {
      section: 'law-enforcement',
      path: '/police-heritage',
      title: 'Police heritage',
      question: 'Where is the history of a police force actually kept?',
      description:
        'Museums, archives and collections that hold police history — and, more surprisingly than it sounds, who runs each of them.',
      count: ROUTED_HERITAGE_INSTITUTIONS.length,
      countLabel: 'institutions',
    },
    {
      section: 'law-enforcement',
      path: '/police-recruitment',
      title: 'Police recruitment',
      question: 'Where does each system publish its own joining information?',
      description:
        'Official recruitment destinations, and which of them is the employer — because the body that trains, the body that publishes the criteria and the body that hires are often three different bodies. No vacancies.',
      count: RECRUITMENT_DESTINATIONS.length,
      countLabel: 'destinations',
    },
    {
      section: 'law-enforcement',
      path: PUBLISHED_COMPARISONS[0]
        ? comparisonPath(PUBLISHED_COMPARISONS[0])
        : '/comparisons',
      title: 'Who polices what',
      question: 'Is policing national, federal, regional or local — and where?',
      description:
        'The platform’s first published comparison: structural questions asked of many systems, with every unresearched answer left visibly empty.',
      count: POLICING_STRUCTURES.length,
      countLabel: 'systems compared',
    },
  ];

  return families.filter((family) => family.section === section && family.count > 0);
}
