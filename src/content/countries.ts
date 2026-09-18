import type { CountryProfile, PresenceState } from './types';

/**
 * The country PLANNING registry — countries that do NOT yet have a published dossier.
 *
 * This is a *planning* registry, not a knowledge base. A country appears here only until its
 * pilot ships; once its dossier is published it is REMOVED from this list and lives in the
 * dossier registry (`src/content/dossiers`) instead. So every entry here is genuinely at
 * coverage `planned`, and the fields that are themselves factual claims — `legalSystemFamilies`
 * and `institutionPresence` — are left empty on purpose.
 *
 * Classifying a country's legal-system family, or recording whether an institution type exists
 * there, is a research output requiring sources. Populating those fields from general impression
 * would be exactly the kind of plausible-but-unsourced content the content model exists to
 * prevent, and `tests/content/countries.test.ts` fails the build if a country below `partial`
 * coverage carries narrative content — or if a published dossier's code is still listed here (the
 * drift that once made /about announce "0 countries researched" while dozens were live).
 *
 * See docs/architecture/content-model.md and docs/roadmap/foundation-roadmap.md.
 */
export const COUNTRIES: readonly CountryProfile[] = [
  {
    code: 'GH',
    name: 'Ghana',
    region: 'Africa',
    legalSystemFamilies: [],
    coverage: 'planned',
    plannedModules: [],
    sources: [],
  },
];

/*
 * The module set a country is assembled from is NOT redeclared here. It lives once, in
 * src/content/country-modules.ts (the route registry), and the /countries page renders that
 * canonical list. A second module array here had drifted — it omitted investigations and
 * forensics (real published modules) and advertised five that never route — so it was removed
 * (finding F3 of the country-scaling audit).
 */

export const PRESENCE_STATE_LABELS: Record<PresenceState, string> = {
  present: 'Present',
  absent: 'Not present',
  'different-function': 'Present under this name, but with a different function',
  historical: 'Formerly present; no longer exists',
  unknown: 'Not established',
};

export const PRESENCE_STATE_DESCRIPTIONS: Record<PresenceState, string> = {
  present:
    'The institution type exists and performs broadly the function this platform describes for that type.',
  absent:
    'No institution of this type exists. Recorded explicitly, because a blank would be indistinguishable from unresearched.',
  'different-function':
    'An institution carrying this name exists but performs a materially different role. The most important state in the model: flattening it into “present” would be a factual error.',
  historical:
    'The institution type existed in the past and no longer does. Never presented in the present tense.',
  unknown:
    'We researched the question and could not establish an answer from acceptable sources.',
};

/**
 * Planning-registry countries **that do not yet have a published dossier**, grouped by region.
 *
 * The exclusion is the whole point (finding F2 of the country-scaling audit): the previous
 * version listed every planning entry, so a country that had since been published still appeared
 * in the "Coverage status" queue badged "Planned" — right beside the link to its researched
 * page. `publishedCodes` is passed in rather than imported from the dossier registry, so this
 * module stays free of a content-layer cycle and the filter is testable with synthetic input.
 */
export function plannedCountriesByRegion(
  publishedCodes: ReadonlySet<string> = new Set(),
): { region: string; countries: CountryProfile[] }[] {
  const regions = new Map<string, CountryProfile[]>();
  for (const country of COUNTRIES) {
    if (publishedCodes.has(country.code)) continue;
    const list = regions.get(country.region);
    if (list) list.push(country);
    else regions.set(country.region, [country]);
  }
  return [...regions.entries()]
    .map(([region, countries]) => ({
      region,
      countries: countries.toSorted((a, b) => a.name.localeCompare(b.name, 'en')),
    }))
    .toSorted((a, b) => a.region.localeCompare(b.region, 'en'));
}

/**
 * The distinct number of countries the site tracks: published dossiers plus planning entries
 * that are not yet published. This is the honest denominator for "N of M countries have
 * researched coverage" — the old code used the raw planning-registry length, which both double
 * counted the six already-published planning entries and ignored the four published countries
 * their pilots had removed from the registry.
 */
export function countryCoverageTotal(publishedCodes: ReadonlySet<string>): number {
  const remainingPlanned = COUNTRIES.filter((c) => !publishedCodes.has(c.code)).length;
  return publishedCodes.size + remainingPlanned;
}

/* -------------------------------------------------------------------------- */
/* Where the coverage actually is (Wave 90)                                   */
/* -------------------------------------------------------------------------- */

/**
 * The world region each covered state belongs to.
 *
 * ---------------------------------------------------------------------------
 * WHY THIS EXISTS, AND WHAT IT REPLACED
 * ---------------------------------------------------------------------------
 * The countries hub told a reader "35 of 34 countries have researched coverage". Two faults in one
 * sentence, and it was live.
 *
 * The arithmetic was wrong because it compared DOSSIERS against COUNTRIES. There are 35 dossiers
 * and 33 states, because the United Kingdom contributes three legal systems and one country code.
 * Mixing the two units produced a number larger than its own denominator.
 *
 * The framing was worse. "N of M" invites a reader to read M as the universe, and M was 34 only
 * because the planning registry happened to hold a single remaining entry. A reader would
 * reasonably conclude the site was within one country of complete. It describes 33 states out of
 * roughly two hundred.
 *
 * So the hub now states what it covers rather than a ratio, and this map is what lets it say WHERE
 * the coverage is without anybody hand-writing a count that can drift. A test requires every
 * published dossier to appear here, so a new country cannot be added without its region being
 * stated — which is the mechanism that keeps the shape honest as the shape changes.
 *
 * Regions are the ordinary geographic ones. No judgement is implied by any grouping, and the
 * Anglosphere entry is a linguistic-institutional grouping used because those four systems share a
 * legal tradition that the geography would obscure.
 */
export const REGION_BY_COUNTRY_CODE: Readonly<Record<string, string>> = {
  AT: 'Europe',
  BE: 'Europe',
  CH: 'Europe',
  CZ: 'Europe',
  DE: 'Europe',
  DK: 'Europe',
  ES: 'Europe',
  FI: 'Europe',
  FR: 'Europe',
  GB: 'Europe',
  GR: 'Europe',
  IE: 'Europe',
  IT: 'Europe',
  NL: 'Europe',
  NO: 'Europe',
  PL: 'Europe',
  PT: 'Europe',
  SE: 'Europe',
  AU: 'Anglosphere (non-European)',
  CA: 'Anglosphere (non-European)',
  NZ: 'Anglosphere (non-European)',
  US: 'Anglosphere (non-European)',
  ID: 'Asia',
  IN: 'Asia',
  JP: 'Asia',
  KR: 'Asia',
  SG: 'Asia',
  AR: 'Latin America',
  BR: 'Latin America',
  MX: 'Latin America',
  KE: 'Africa',
  NG: 'Africa',
  ZA: 'Africa',
  UA: 'Europe',
};

/**
 * How many STATES are covered in each region, most first.
 *
 * States, not dossiers — the distinction the broken headline lost. Three of the dossiers describe
 * legal systems within one state, and counting them as three countries would overstate the reach
 * of the coverage by exactly the amount that matters.
 */
export function coverageByRegion(
  publishedCodes: ReadonlySet<string>,
): { region: string; states: number }[] {
  const counts = new Map<string, number>();
  for (const code of publishedCodes) {
    const region = REGION_BY_COUNTRY_CODE[code];
    if (!region) continue;
    counts.set(region, (counts.get(region) ?? 0) + 1);
  }
  return [...counts.entries()]
    .map(([region, states]) => ({ region, states }))
    .toSorted((a, b) => b.states - a.states || a.region.localeCompare(b.region, 'en'));
}

/** Covered states with no region recorded. Must be empty; a test holds it there. */
export function statesMissingARegion(publishedCodes: ReadonlySet<string>): string[] {
  return [...publishedCodes].filter((code) => !REGION_BY_COUNTRY_CODE[code]).toSorted();
}
