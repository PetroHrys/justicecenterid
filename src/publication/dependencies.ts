import { SOURCES } from '../content/sources';
import { RECRUITMENT_DESTINATIONS } from '../content/recruitment-destinations';
import { PUBLISHED_DOSSIERS } from '../content/dossiers';
import { ALL_GUIDES } from '../content/guides';
import { countryModulePath } from '../content/country-modules';
import { guidePath } from '../content/guides';
import type {
  ContentClass,
  DependencyMode,
  FallbackBehaviour,
  PublicationDependency,
} from './types';

/**
 * Which published claims depend on which evidence.
 *
 * ---------------------------------------------------------------------------
 * THE GRANULARITY, AND WHY IT IS NOT FACT-LEVEL
 * ---------------------------------------------------------------------------
 * Fact-level dependency would be better and this content architecture cannot support it. A
 * `Block` carries `sources` but has NO STABLE IDENTIFIER — there is no `id` on any block in the
 * corpus, checked across 254 country modules and 205 guides. A dependency pointing at "the
 * third paragraph" would silently move to a different claim the first time someone inserted a
 * sentence, which is worse than no dependency at all because it would look like one.
 *
 * So the unit is the RECORD: a recruitment destination, a country module, a guide, an
 * institution. Each has a stable id that survives editing and a declared source list.
 *
 * ---------------------------------------------------------------------------
 * DECLARED, NEVER INFERRED
 * ---------------------------------------------------------------------------
 * Nothing here is derived from a link, a matching URL string, a prose mention, the order of a
 * source array, or a route name. Every dependency is built from an explicit `sources` field on
 * an explicit record. That is deliberate: inference would produce a graph that looks complete
 * and is wrong in ways nobody can see, and revocation acting on a wrong graph takes down pages
 * that had nothing to do with the source.
 *
 * ---------------------------------------------------------------------------
 * COMPLETENESS IS A RULE, NOT A LIST
 * ---------------------------------------------------------------------------
 * Hand-picking which content to protect does not survive the next author. `requiresDeclaration`
 * states the rule — anything resting on decaying evidence, plus the whole recruitment surface —
 * and a guard asserts the declarations satisfy it. Adding a campaign source without declaring
 * its dependants is a test failure.
 */

/** Content classes whose evidence decays, and which therefore must be declared. */
const DECAYING: ReadonlySet<string> = new Set(['campaign', 'future-time-sensitive']);

const volatilityOf = new Map(SOURCES.map((source) => [source.id, source.volatility]));

/** Whether a set of sources includes evidence that decays. */
export function citesDecayingEvidence(sourceIds: readonly string[]): boolean {
  return sourceIds.some((id) => DECAYING.has(volatilityOf.get(id) ?? ''));
}

/**
 * The content class of a unit, from the evidence beneath it.
 *
 * The WORST class wins: a module resting on one campaign source and two structural ones is
 * campaign, because the decaying source is the one that decides how long the claim can stand.
 */
export function classOf(sourceIds: readonly string[]): ContentClass {
  const classes = sourceIds.map((id) => volatilityOf.get(id));
  if (classes.includes('campaign')) return 'campaign';
  if (classes.includes('procedural')) return 'procedural';
  if (classes.includes('structural')) return 'structural';
  return 'informational';
}

/**
 * The safe rendering behaviour for a class of content.
 *
 * Deliberately NOT one universal warning. A structural claim about which ministry a force
 * answers to does not need a page-level banner when its source is briefly unreachable; a
 * campaign-anchored eligibility rule does. The mapping is stated once, here, so that changing
 * it is a visible decision rather than an accumulation of special cases.
 */
export function fallbackFor(
  contentClass: ContentClass,
  mode: DependencyMode = 'all-required',
): FallbackBehaviour {
  /*
   * PROPORTIONALITY FIRST. `any-sufficient` means the evidence CORROBORATES the claim rather
   * than carrying it — a guide that cites the 2024 Garda booklet as one illustration among ten
   * systems. Rendering that whole guide as historical because one illustration's URL moved
   * would be alarming and wrong, and the reader would learn to ignore the notice. A bounded
   * caution is the proportionate answer, and `future-time-sensitive` is the one class where
   * proportionality does not apply, because nothing may imply an opening is still open.
   */
  if (mode === 'any-sufficient' && contentClass !== 'future-time-sensitive') {
    return 'bounded-caution';
  }

  switch (contentClass) {
    /* Nothing is asserted as current, so the claim survives with its date on it. */
    case 'structural':
      return 'bounded-caution';
    /* Entry routes and requirements: drop the positive assertion, keep the page. */
    case 'procedural':
      return 'neutral-notice';
    /* The evidence IS a named competition, and the honest presentation is past tense. */
    case 'campaign':
      return 'render-historical';
    /* An opening or a deadline. Nothing may imply it is still open. */
    case 'future-time-sensitive':
      return 'suppress-record';
    default:
      return 'neutral-notice';
  }
}

/**
 * Does this unit require a declaration?
 *
 * Two independent triggers:
 *   - it rests on decaying evidence (campaign, or the future-time-sensitive class that has no
 *     members yet but will when the first vacancy arrives);
 *   - it is part of the recruitment surface, which is where time-sensitive content will appear
 *     first and which is the reason this programme exists.
 */
export function requiresDeclaration(unit: {
  sourceIds: readonly string[];
  isRecruitmentSurface: boolean;
}): boolean {
  return unit.isRecruitmentSurface || citesDecayingEvidence(unit.sourceIds);
}

function destinationDependencies(): PublicationDependency[] {
  return RECRUITMENT_DESTINATIONS.map((destination) => {
    const sourceIds = [destination.sourceId];
    const contentClass = classOf(sourceIds);
    return {
      contentId: `destination:${destination.id}`,
      route: '/police-recruitment',
      sourceIds,
      /* One source, so the mode is trivially satisfied — but stated rather than assumed. */
      mode: 'all-required' as const,
      contentClass,
      fallback: fallbackFor(contentClass, 'all-required'),
      claim: `Where ${destination.countryName} publishes its official joining information.`,
    };
  });
}

function recruitmentModuleDependencies(): PublicationDependency[] {
  const out: PublicationDependency[] = [];
  for (const dossier of PUBLISHED_DOSSIERS) {
    for (const content of dossier.modules) {
      if (content.status !== 'published') continue;
      const isRecruitment = content.moduleId === 'police-recruitment';
      if (
        !requiresDeclaration({
          sourceIds: content.sources,
          isRecruitmentSurface: isRecruitment,
        })
      ) {
        continue;
      }
      const contentClass = classOf(content.sources);
      out.push({
        contentId: `module:${dossier.slug}/${content.moduleId}`,
        route: countryModulePath(dossier.slug, content.moduleId),
        sourceIds: content.sources,
        /*
         * A module states many things from many sources, and losing one does not falsify the
         * rest — but it does mean the module can no longer be presented as wholly current.
         */
        mode: 'all-required' as const,
        contentClass,
        fallback: fallbackFor(contentClass, 'all-required'),
        claim: content.title,
      });
    }
  }
  return out;
}

function guideDependencies(): PublicationDependency[] {
  return ALL_GUIDES.filter(
    (guide) =>
      guide.status === 'published' &&
      requiresDeclaration({ sourceIds: guide.sources, isRecruitmentSurface: false }),
  ).map((guide) => {
    const contentClass = classOf(guide.sources);
    return {
      contentId: `guide:${guide.slug}`,
      route: guidePath(guide),
      /*
       * Only the DECAYING sources are declared as the dependency. A guide resting on ten
       * structural statutes and one campaign booklet must not be revoked because a statute's
       * host had a bad night — the campaign source is the one whose change matters.
       */
      sourceIds: guide.sources.filter((id) => DECAYING.has(volatilityOf.get(id) ?? '')),
      /*
       * Any one of them surviving is enough for the guide to stand: these guides cite a
       * campaign document as ONE illustration among several systems, never as their spine.
       */
      mode: 'any-sufficient' as const,
      contentClass,
      fallback: fallbackFor(contentClass, 'any-sufficient'),
      claim: guide.title,
    };
  });
}

/** Every declared dependency, in a stable order so two runs are diffable. */
export const PUBLICATION_DEPENDENCIES: readonly PublicationDependency[] = [
  ...destinationDependencies(),
  ...recruitmentModuleDependencies(),
  ...guideDependencies(),
].sort((a, b) => a.contentId.localeCompare(b.contentId));

/**
 * Source id -> dependants, built once.
 *
 * The scale requirement in one data structure. Answering "what does this source affect" by
 * scanning every content unit would be O(sources x units) per run — at 1,000 sources and 10,000
 * units that is ten million comparisons every build. This index is built once, in O(units), and
 * every lookup afterwards is O(1).
 */
export const DEPENDANTS_BY_SOURCE: ReadonlyMap<string, readonly PublicationDependency[]> =
  (() => {
    const index = new Map<string, PublicationDependency[]>();
    for (const dependency of PUBLICATION_DEPENDENCIES) {
      for (const sourceId of dependency.sourceIds) {
        const existing = index.get(sourceId);
        if (existing) existing.push(dependency);
        else index.set(sourceId, [dependency]);
      }
    }
    return index;
  })();

/** What a change to one source affects. Empty when nothing depends on it. */
export function dependantsOf(sourceId: string): readonly PublicationDependency[] {
  return DEPENDANTS_BY_SOURCE.get(sourceId) ?? [];
}

export function dependencyFor(contentId: string): PublicationDependency | undefined {
  return PUBLICATION_DEPENDENCIES.find((d) => d.contentId === contentId);
}
