/**
 * The canonical list of public routes.
 *
 * This module is the machine-readable registry boundary between the content layer and the
 * tooling that checks it. Two rules keep it importable by plain Node:
 *
 *   1. **Relative imports only.** No `@/` path alias, because Node does not resolve the
 *      TypeScript path mapping.
 *   2. **No framework imports.** Nothing here touches React, Next, or any browser API.
 *
 * Together those let `scripts/verify-output.mjs` do `await import('../src/content/public-routes.ts')`
 * under Node's native type stripping and get the real registry — replacing the previous
 * approach of regex-parsing TypeScript source, which duplicated the source of truth and would
 * have become unmaintainable once country modules generated routes.
 *
 * `src/lib/routes.ts` builds its richer RouteRecord list from this same array, so the app and
 * the verifier cannot disagree about what exists.
 */

import { COUNTRY_MODULES } from './country-modules';
import { ROUTED_TRAINING_INSTITUTIONS, trainingInstitutionPath } from './training-institutions';
import { PUBLISHED_DOSSIERS, publishedModules } from './dossiers';
import { PUBLISHED_GUIDES, guidePath } from './guides';
import { PUBLISHED_HISTORY, historyPath } from './history';
import { glossaryPath } from './glossary';
import { ROUTED_GLOSSARY } from './glossary-routes';
import { ROUTED_INSTITUTION_TYPES, institutionPath } from './institutions';
import { ROUTED_POLICE_INSTITUTIONS, policeInstitutionPath } from './police-institutions';
import { ROUTED_RANK_SYSTEMS, rankSystemPath } from './rank-systems';
import { PUBLISHED_COMPARISONS, comparisonPath } from './comparisons';
import { ROUTED_HERITAGE_INSTITUTIONS, heritageInstitutionPath } from './heritage-institutions';
import { ROUTED_PROFESSIONS, professionPath } from './professions';
import { SECTIONS } from './sections';

export type PublicRouteKind =
  | 'home'
  | 'history-entry'
  | 'section'
  | 'guide'
  | 'hub'
  | 'platform'
  | 'country'
  | 'country-module'
  | 'institution'
  | 'police-institution'
  | 'training-institution'
  | 'rank-system'
  | 'comparison'
  | 'heritage-institution'
  | 'profession'
  | 'glossary-term';

export interface PublicRoute {
  path: string;
  kind: PublicRouteKind;
  title: string;
  /** The entity's own updatedOn. Never a build timestamp. */
  lastModified?: string;
  parent?: string;
}

const HUB_SLUGS = [
  /*
   * Wave 15. A top-level route rather than a guide under /justice, because the page is about
   * all nine sections rather than about justice principles, and because /timeline and
   * /comparisons already establish the pattern for a corpus-spanning page at this level.
   */
  ['justice-system', 'How a Justice System Works'],
  ['countries', 'Countries'],
  ['history', 'History'],
  ['timeline', 'Timeline'],
  ['professions', 'Professions'],
  ['institutions', 'Institutions'],
  /*
   * Wave 36. A hub of NAMED police organisations, kept separate from /institutions, which is
   * a taxonomy of kinds of body. The two answer different questions — "what is a gendarmerie"
   * against "what is the Guarda Nacional Republicana" — and merging them would have made both
   * worse. See src/content/police-institutions.ts for the reasoning.
   */
  ['police-organisations', 'Police Organisations'],
  /*
   * Wave 37. Rank systems get their own hub rather than sitting under /police-organisations,
   * because three of them belong to no single organisation — Berlin's tracks and Norway's
   * position codes are properties of a system, not of a force — and because the question a
   * reader arrives with is "how do police ranks work here", not "tell me about this force".
   */
  ['police-ranks', 'Police Ranks'],
  /*
   * Wave 39. Museums, archives and collections that keep police history. Separate from
   * /police-organisations because a museum is not a force — different operator, different
   * relationship to the public, and a different failure mode if the page is wrong.
   */
  ['police-heritage', 'Police Heritage'],
  /*
   * Wave 44. Official recruitment DESTINATIONS — where each system publishes its own joining
   * information. It is a separate hub from /police-organisations because the question is not
   * "what is this force" but "who decides whether I can join it", and those have different
   * answers: in England and Wales a national service publishes the criteria while 43 forces do
   * the employing, and in Norway a university college admits students that the police does not
   * employ. It is NOT a job board, and the content model cannot express a vacancy — see
   * docs/research/wave-44-vacancy-decision.md.
   */
  ['police-recruitment', 'Police Recruitment'],
  /*
   * Wave 58. Bodies that TRAIN police officers, which is a different question from every hub
   * above it and was checked against each before the route was created:
   *
   *   /institutions            what KIND of body something is. A taxonomy, not a directory.
   *   /police-organisations    what a named police FORCE is. A trainer is not a force.
   *   /police-recruitment      who decides whether you can JOIN. A trainer usually does not.
   *   the degree guide         whether police training LEADS TO A DEGREE, across systems.
   *
   * The last of those is the one this hub could have cannibalised, and the split is kept
   * deliberately: the guide owns the comparative question and this hub owns the institutions,
   * so a reader asking "does it lead to a degree" is sent to the guide from here rather than
   * given a second, thinner answer.
   *
   * Named "police training institutions" rather than "police academies" because the second is
   * inaccurate for most of the family: Germany's DHPol is a university that teaches nobody at
   * entry, and calling it an academy would misdescribe it in the URL.
   */
  ['police-training-institutions', 'Police Training Institutions'],
  ['glossary', 'Glossary'],
  ['comparisons', 'Comparisons'],
  ['sources', 'Research and Sources'],
] as const;

const PLATFORM_SLUGS = [
  ['about', 'About'],
  ['mission', 'Mission'],
  ['editorial-policy', 'Editorial Policy'],
  ['corrections-policy', 'Corrections Policy'],
  ['methodology', 'Research Methodology'],
  ['contact', 'Contact'],
  ['privacy', 'Privacy'],
  ['terms', 'Terms'],
  ['disclaimer', 'Disclaimer'],
  /* Waves 135–138: the owner-curated HELPERG ecosystem directory. One address, no aliases. */
  ['interesting-tools', 'Interesting tools'],
  /*
   * Wave 164: the one commercial page. A PLATFORM route, never an editorial or entity one
   * (docs/product/editorial-commercial-firewall.md rule 1), and the only route a commercial
   * relationship record may name (src/content/commerce-boundary.ts).
   */
  ['travel', 'Travel for public-service work'],
] as const;

function buildRoutes(): PublicRoute[] {
  const routes: PublicRoute[] = [{ path: '/', kind: 'home', title: 'Home' }];

  for (const section of SECTIONS) {
    routes.push({
      path: `/${section.id}`,
      kind: 'section',
      title: section.title,
      parent: '/',
    });
  }

  for (const guide of PUBLISHED_GUIDES) {
    routes.push({
      path: guidePath(guide),
      kind: 'guide',
      title: guide.shortTitle ?? guide.title,
      lastModified: guide.updatedOn,
      parent: `/${guide.section}`,
    });
  }

  for (const [slug, title] of HUB_SLUGS) {
    routes.push({ path: `/${slug}`, kind: 'hub', title, parent: '/' });
  }

  /*
   * Wave 18. /history is a hub with its own page, and history entries are its children — the
   * same shape as /countries, /institutions, /professions and /glossary, so no new routing
   * concept is introduced.
   */
  for (const entry of PUBLISHED_HISTORY) {
    routes.push({
      path: historyPath(entry),
      kind: 'history-entry',
      title: entry.title,
      lastModified: entry.updatedOn,
      parent: '/history',
    });
  }

  for (const [slug, title] of PLATFORM_SLUGS) {
    routes.push({ path: `/${slug}`, kind: 'platform', title, parent: '/' });
  }

  /*
   * Reference detail routes (Wave 2). Only records marked `fact-checked` are routed —
   * `editorial-review` records remain summaries on their hub and produce nothing here,
   * which is how two unsourceable institution types stay off the sitemap.
   */
  for (const institution of ROUTED_INSTITUTION_TYPES) {
    routes.push({
      path: institutionPath(institution),
      kind: 'institution',
      title: institution.shortTitle ?? institution.title,
      lastModified: institution.updatedOn,
      parent: '/institutions',
    });
  }

  /*
   * Glossary detail routes (Wave 3). ROUTED_GLOSSARY is derived from the publication gate
   * rather than from a flag — see src/content/glossary-routes.ts — so a term appears here
   * only if it actually carries the substance a page needs.
   */
  /*
   * Named police organisations (Wave 36). Only `active` records are routed: a body whose
   * current status is unresolved does not get a page, and a historical body must never be
   * reachable at a URL that presents it as current.
   */
  for (const institution of ROUTED_POLICE_INSTITUTIONS) {
    routes.push({
      path: policeInstitutionPath(institution),
      kind: 'police-institution',
      title: institution.officialName,
      lastModified: institution.updatedOn,
      parent: '/police-organisations',
    });
  }

  /*
   * Police training institutions (Wave 58). Only published records are routed, and the family
   * exists at all only because the threshold set in Wave 35 and restated in Wave 43 was met on
   * the evidence: twelve institutions across twelve systems. If a later wave takes the count
   * below twelve, the guard in tests/content/wave58-training-institutions.test.ts fails rather
   * than the hub quietly thinning.
   */
  for (const institution of ROUTED_TRAINING_INSTITUTIONS) {
    routes.push({
      path: trainingInstitutionPath(institution),
      kind: 'training-institution',
      title: institution.officialName,
      lastModified: institution.updatedOn,
      parent: '/police-training-institutions',
    });
  }

  /*
   * Rank systems (Wave 37). One page per SYSTEM, never one page per rank: a page for
   * "Sergeant" would be a page about a word that means different things in every system that
   * uses it, and would be the thin-page explosion the brief warns against.
   */
  for (const system of ROUTED_RANK_SYSTEMS) {
    routes.push({
      path: rankSystemPath(system),
      kind: 'rank-system',
      title: system.title,
      lastModified: system.updatedOn,
      parent: '/police-ranks',
    });
  }

  /*
   * Comparisons (Wave 38). /comparisons was a policy page saying no comparison had been
   * published and setting the standard one would have to meet. It is now a hub with children,
   * and the standard it set is what they are checked against.
   */
  for (const comparison of PUBLISHED_COMPARISONS) {
    routes.push({
      path: comparisonPath(comparison),
      kind: 'comparison',
      title: comparison.title,
      lastModified: comparison.updatedOn,
      parent: '/comparisons',
    });
  }

  /*
   * Heritage institutions (Wave 39). Each is a real, verified body; nothing here is routed on
   * the strength of a search result.
   */
  for (const institution of ROUTED_HERITAGE_INSTITUTIONS) {
    routes.push({
      path: heritageInstitutionPath(institution),
      kind: 'heritage-institution',
      title: institution.officialName,
      lastModified: institution.updatedOn,
      parent: '/police-heritage',
    });
  }

  for (const term of ROUTED_GLOSSARY) {
    routes.push({
      path: glossaryPath(term),
      kind: 'glossary-term',
      title: term.term,
      lastModified: term.updatedOn,
      parent: '/glossary',
    });
  }

  for (const profession of ROUTED_PROFESSIONS) {
    routes.push({
      path: professionPath(profession),
      kind: 'profession',
      title: profession.shortTitle ?? profession.title,
      lastModified: profession.updatedOn,
      parent: '/professions',
    });
  }

  /*
   * Country routes. Only published dossiers and only published modules — a draft module
   * produces nothing here, which is what keeps unfinished research out of the sitemap.
   */
  for (const dossier of PUBLISHED_DOSSIERS) {
    routes.push({
      path: `/countries/${dossier.slug}`,
      kind: 'country',
      title: dossier.name,
      lastModified: dossier.updatedOn,
      parent: '/countries',
    });

    for (const content of publishedModules(dossier)) {
      const definition = COUNTRY_MODULES.find((m) => m.id === content.moduleId);
      if (!definition) continue;
      routes.push({
        path: `/countries/${dossier.slug}/${definition.slug}`,
        kind: 'country-module',
        title: content.title,
        lastModified: content.updatedOn,
        parent: `/countries/${dossier.slug}`,
      });
    }
  }

  return routes;
}

export const PUBLIC_ROUTES: readonly PublicRoute[] = buildRoutes();

export const PUBLIC_ROUTE_PATHS: readonly string[] = PUBLIC_ROUTES.map((r) => r.path);
