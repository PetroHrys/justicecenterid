/**
 * The content model.
 *
 * This module is the editorial safeguard expressed as types: honest content is easy to
 * express, and several classes of dishonest content are impossible to type. It knows
 * nothing about React, Next.js, or routing, so the whole validation suite runs in Node.
 *
 * Reasoning, and the four deviations from the brief's suggested shape, are documented in
 * docs/architecture/content-model.md.
 */

/* -------------------------------------------------------------------------- */
/* Enumerations                                                               */
/* -------------------------------------------------------------------------- */

export const CONTENT_STATUSES = [
  'draft',
  'research',
  'review',
  'published',
  'archived',
] as const;
export type ContentStatus = (typeof CONTENT_STATUSES)[number];

export const REVIEW_STATUSES = [
  'unreviewed',
  'editorial-review',
  'fact-checked',
  'needs-update',
] as const;
export type ReviewStatus = (typeof REVIEW_STATUSES)[number];

export const SAFETY_REVIEWS = ['not-required', 'pending', 'cleared'] as const;
export type SafetyReview = (typeof SAFETY_REVIEWS)[number];

export const SOURCE_TYPES = [
  'legislation',
  'government',
  'court-record',
  'international-organization',
  'academic',
  'archive',
  'museum',
  'book',
  'journalism',
  'institutional',
  'other',
] as const;
export type SourceType = (typeof SOURCE_TYPES)[number];

export const ENTITY_TYPES = [
  'concept',
  'institution',
  'profession',
  'country',
  'jurisdiction',
  'historical-period',
  'legal-system',
  'investigation-method',
  'forensic-discipline',
  'glossary-term',
  'comparison',
] as const;
export type EntityType = (typeof ENTITY_TYPES)[number];

/** Addition: makes "historical is never presented as current" machine-checkable. */
export const TEMPORAL_SCOPES = ['current', 'historical', 'mixed'] as const;
export type TemporalScope = (typeof TEMPORAL_SCOPES)[number];

/** Addition: how the platform tells the truth about what it does not cover. */
export const COVERAGE_STATES = [
  'none',
  'planned',
  'in-research',
  'partial',
  'established',
] as const;
export type CoverageState = (typeof COVERAGE_STATES)[number];

/** Addition: fact/analysis separation at paragraph granularity. */
export const CLAIM_TYPES = [
  'fact',
  'analysis',
  'attributed-opinion',
  'uncertain',
  'disputed',
] as const;
export type ClaimType = (typeof CLAIM_TYPES)[number];

/**
 * Addition: the mechanism for "not every country has sheriffs".
 * `different-function` is the important member — a shared name across jurisdictions does
 * not imply a shared role, and flattening that into `present` would be a factual error.
 */
export const PRESENCE_STATES = [
  'present',
  'absent',
  'different-function',
  'historical',
  'unknown',
] as const;
export type PresenceState = (typeof PRESENCE_STATES)[number];

export const LEGAL_SYSTEM_FAMILIES = [
  'common-law',
  'civil-law',
  'customary',
  'religious',
  'mixed',
] as const;
export type LegalSystemFamily = (typeof LEGAL_SYSTEM_FAMILIES)[number];

/** Tier 1 knowledge sections. A section id is also its URL segment. */
export const SECTION_IDS = [
  'justice',
  'law-enforcement',
  'courts',
  'prosecution',
  'defence',
  'investigations',
  'forensics',
  'corrections',
  'public-safety',
] as const;
export type SectionId = (typeof SECTION_IDS)[number];

/**
 * Sections where a safety review is mandatory before publication.
 * Enforced by tests/content/safety.test.ts.
 */
export const SAFETY_SENSITIVE_SECTIONS: readonly SectionId[] = [
  'law-enforcement',
  'investigations',
  'forensics',
  'public-safety',
  /*
   * Added by Wave 11. The defence cluster's risk profile is the same shape as the others on this
   * list: material about answering a criminal case is one step from material about evading one.
   * A safety review is therefore mandatory before anything in `/defence` can publish.
   */
  'defence',
  /*
   * Added by Wave 13, on the same reasoning that put `defence` on this list. Material
   * describing how custody, supervision, licence conditions and release decisions operate is
   * one step from material describing how to defeat them. A safety review is therefore
   * mandatory before anything in `/corrections` can publish.
   */
  'corrections',
];

/*
 * The module vocabulary. Every member except `overview` is a routable module in the country
 * module registry (src/content/country-modules.ts); `overview` is deliberately the country hub
 * itself, not a child route, and a test pins that it is absent from the route registry.
 *
 * Four aspirational members from the original foundation — ranks-and-organisation,
 * training-and-academies, professional-conditions, museums-and-archives — were removed by the
 * country-scaling audit (finding F3): no dossier ever used them and they had no route, so they
 * were hypothetical architecture described as current. Where such material exists it is covered
 * inside an existing module's prose, not as a separate route.
 */
export const COUNTRY_MODULE_IDS = [
  'overview',
  'justice-system',
  'law-enforcement',
  'courts',
  'prosecution',
  'investigations',
  'forensics',
  'corrections',
  'border-and-customs',
  'oversight',
  /*
   * WAVE 25. Country-level police recruitment and entry paths.
   *
   * A module rather than a new route family, because every fact it carries is
   * jurisdiction-specific: who recruits, what the entry routes are, what eligibility applies,
   * and how quickly any of it changes. Putting it under /countries/{country}/ inherits the
   * registry that already drives routes, navigation, breadcrumbs, the sitemap and the output
   * verifier — and inherits `factsVerifiedOn`, which is the freshness anchor this content needs
   * more than any other content in the corpus.
   *
   * Deliberately NOT in REQUIRED_PUBLISHED_MODULES: 32 dossiers exist and this wave researched
   * six. A required module would either break every unresearched country or invite thin
   * template pages, which is exactly what the wave brief forbids.
   */
  'police-recruitment',
  'history',
  'timeline',
  'sources',
] as const;
export type CountryModuleId = (typeof COUNTRY_MODULE_IDS)[number];

/* -------------------------------------------------------------------------- */
/* Jurisdictions (precondition A1)                                            */
/* -------------------------------------------------------------------------- */

/**
 * Levels at which a jurisdiction can sit.
 *
 * Deliberately a flat vocabulary rather than a universal geopolitical ontology. It covers the
 * systems we can foresee needing — France, US, UK, Germany, Canada, autonomous regions,
 * dependent territories — and stops there. Adding a level later is cheap; unwinding an
 * over-general ontology is not.
 */
export const JURISDICTION_LEVELS = [
  'international',
  'supranational',
  'country',
  'federal',
  'constituent-country',
  /*
   * Added by the England and Wales dossier (Wave 76). A legal system is not a state and not a
   * constituent country, and the United Kingdom is the case that forces the distinction: it is
   * one state containing THREE legal systems, and "England and Wales" spans two constituent
   * countries while being a single system for policing, prosecution, courts and corrections.
   *
   * `constituent-country` is the nearest existing fit and it is wrong in both directions.
   * England is a constituent country and is not a legal system on its own; England and Wales is
   * a legal system and is not a constituent country. Filing it under either would collapse the
   * three-systems distinction this platform has held since the recruitment work, where England
   * and Wales recruit under one national set of criteria, Police Scotland runs its own, and
   * Northern Ireland is a third.
   *
   * The test of whether a level earns its place here has been reuse. This one is earned before
   * it is reused: Scotland and Northern Ireland are the same category of thing, and a model that
   * could not name what England and Wales IS would have to misname all three.
   */
  'legal-system',
  /*
   * Added by the Spain pilot. A Spanish autonomous community (comunidad autónoma) is a
   * politically autonomous region with its own Statute of Autonomy, elected assembly and
   * devolved competences — some run their own police and prison administration. Filing it under
   * `region` (a French-style administrative tier with no legislative power) would group two
   * categorically different things, exactly the miscategorisation the Japan pilot avoided by
   * adding `prefecture`. Spain is a decentralised UNITARY state, not a federation — its
   * Constitution (art. 145.1) expressly forbids federation of the communities.
   *
   * VALIDATED BY REUSE (Finland pilot). Åland (Ahvenanmaa) is Finland's autonomous region, with
   * its own legislature (the Lagting) and devolved competences under the Act on the Autonomy of
   * Åland (1144/1991) — including legislative competence over policing (s. 18(6)), while criminal
   * law, the courts, prosecution and the enforcement of sentences stay with the State (s. 27). It
   * is the same category of thing as a Spanish comunidad autónoma — an autonomous, legislature-
   * bearing region, not a French administrative `region` — so it reuses this level in a second,
   * differently constituted unitary state. Two countries now use it, which is what earns the level.
   */
  'autonomous-community',
  'state',
  'province',
  'region',
  'department',
  /*
   * Added by the Japan pilot. A Japanese prefecture (todofuken) is the first-level sub-national
   * division and, crucially for this platform, the level at which police are administered.
   * `province` would be the nearest existing fit, but Japan's prefectures are institutionally
   * central to the pilot (prefectural police, prefectural public safety commissions), so a
   * `province` label would obscure exactly what the pilot is testing. Adding a level is cheap.
   */
  'prefecture',
  'county',
  'municipality',
  'local',
  'territory',
  /*
   * Added by the United States pilot. A tribal nation is not a state, a territory or a special
   * subdivision — it is a separate sovereign. Filing it under `special` (the previous grab-bag)
   * would group an inherent sovereign with administrative special-status regions and quietly
   * misdescribe it. See `authorityBasis`.
   */
  'tribal',
  'special',
] as const;
export type JurisdictionLevel = (typeof JURISDICTION_LEVELS)[number];

/**
 * Where a jurisdiction's authority comes from — as distinct from where it geographically sits.
 *
 * Forced by the United States pilot. The parent link (`parentJurisdictionId`) had one meaning
 * in the France and Germany pilots: the child derives its competences from the parent (a
 * département from the Republic, a Land from the federation, both under the national
 * constitution). The US breaks that, because geographic inclusion is not legal subordination:
 *
 *   - A tribal nation sits geographically within the United States and usually within a state,
 *     but its sovereignty is INHERENT — it predates the Constitution and is not derived from
 *     the federal government. Recording its parent as `us` without this field would assert that
 *     a tribe is a subdivision of the federal government, which is false and is exactly the
 *     error the platform exists to prevent.
 *   - The states hold RESERVED powers (Tenth Amendment): authority not delegated to the
 *     federation is reserved to them, the inverse of a system where sub-national bodies derive
 *     their powers from the centre.
 *   - The District of Columbia is under Congress's PLENARY authority — neither a reserved-power
 *     state nor an inherent sovereign.
 *
 * Optional. Every France and Germany record omits it and is unaffected; the default
 * (`delegated`) is the parent-derives meaning those pilots already assumed.
 */
export const AUTHORITY_BASES = [
  /** Derived from and subordinate to the parent jurisdiction. The prior default meaning. */
  'delegated',
  /** Powers reserved to this level; the centre holds only what is enumerated to it. */
  'reserved-powers',
  /** Inherent sovereignty not derived from the parent; parent link is geographic only. */
  'inherent-sovereign',
  /** Under the plenary authority of the national legislature; not a reserved-power unit. */
  'federal-plenary',
  /** Not researched. */
  'unknown',
] as const;
export type AuthorityBasis = (typeof AUTHORITY_BASES)[number];

/**
 * How a jurisdiction relates to one institutional function.
 *
 * This exists because **a geographic subdivision is not automatically a legal jurisdiction**,
 * and conflating the two is the commonest error in comparative writing. A French département
 * is a real administrative territory, but it does not have its own court system — the judicial
 * map is drawn separately and does not follow departmental boundaries. Recording that as
 * `national` rather than `own` is the difference between an accurate page and a
 * plausible-sounding wrong one.
 */
export const FUNCTION_SCOPES = [
  /** This jurisdiction has its own distinct arrangement for this function. */
  'own',
  /** The function is organised nationally; this level is not where it is decided. */
  'national',
  /** Shared with, or exercised jointly with, another jurisdiction. */
  'shared',
  /** Exercised here, but under authority delegated from a parent jurisdiction. */
  'delegated',
  /**
   * This jurisdiction holds the function but procures its DELIVERY from an institution of
   * another order of government under an agreement — the provider stays owned and governed by
   * the other order; the client funds the service but does not own the institution.
   *
   * Added by the Canada pilot. RCMP contract policing is the forcing case: policing is
   * constitutionally the province's (Constitution Act 1867 s.92(14)), but in eight provinces
   * and the three territories it is delivered by the Royal Canadian Mounted Police — a federal
   * institution that remains federally governed (RCMP Act ss.3, 5) — under a cost-shared Police
   * Service Agreement (RCMP Act s.20). None of `own` (not the province's force), `delegated`
   * (delegation runs parent→child; here a province procures a federal service), `national` (the
   * province decides and pays most of the cost) or `shared` (implies concurrent authority that
   * does not exist) states this honestly. The provider's identity and the agreement's terms live
   * in the module PROSE, not in a typed institution registry — this is a scope value, not a
   * relationship graph. Contrast the s.96 superior courts, which the province OWNS (courtScope
   * `own`) with federally appointed judges: that is a note on an owned institution, not procured
   * delivery, so it stays `own`.
   */
  'contracted',
  /** The function does not exist at this level at all. */
  'none',
  /** Not yet researched. Never a substitute for `none`. */
  'unknown',
] as const;
export type FunctionScope = (typeof FUNCTION_SCOPES)[number];

/**
 * The five institutional functions the jurisdiction model tracks.
 */
export const INSTITUTIONAL_FUNCTIONS = [
  'legal-system',
  'policing',
  'courts',
  'prosecution',
  'corrections',
] as const;
export type InstitutionalFunction = (typeof INSTITUTIONAL_FUNCTIONS)[number];

/**
 * WHO MAY LEGISLATE on a function — as distinct from who administers it.
 *
 * Forced by the Germany pilot. The Basic Law separates these two questions explicitly and
 * they do not track each other: Article 74(1) no. 1 places criminal law and court organisation
 * under *concurrent* legislative power, while Article 83 provides that "the Länder shall
 * execute federal laws in their own right". Federal law, Land administration, in the same
 * sentence of constitutional design.
 *
 * `FunctionScope` answers only the administration question. Recording Germany with
 * `courtScope: 'own'` at Land level is correct and, on its own, actively misleading — it
 * suggests the Länder also write the law of court organisation, which they largely do not.
 * France never exposed this because a unitary state collapses the two.
 */
export const LEGISLATIVE_COMPETENCES = [
  /** Only the federal/national level may legislate. */
  'exclusive-federal',
  /** Both levels may legislate, typically with federal law taking precedence when exercised. */
  'concurrent',
  /** The federal level sets a framework; the sub-national level fills it in. */
  'framework',
  /** Only the sub-national level may legislate. */
  'exclusive-subnational',
  /** No legislative competence attaches at this level. */
  'none',
  /** Not researched. */
  'unknown',
] as const;
export type LegislativeCompetence = (typeof LEGISLATIVE_COMPETENCES)[number];

export interface JurisdictionRecord {
  id: string;
  /** URL-safe segment. Unique within a country. */
  slug: string;
  name: string;
  shortName?: string;
  /** ISO 3166-1 alpha-2, or 'INT'/'EU' for international and supranational records. */
  countryCode: string;
  level: JurisdictionLevel;
  /**
   * Additional tiers whose competences this jurisdiction also exercises.
   *
   * Forced by the France pilot. Martinique and Guyane are *collectivités territoriales
   * uniques*: a single body exercising both departmental and regional competences, created
   * under the last paragraph of Constitution Article 73. A flat `level` cannot express that,
   * and picking either tier alone would be factually wrong.
   */
  alsoExercisesLevels?: JurisdictionLevel[];
  /**
   * The parent this jurisdiction sits under.
   *
   * Its meaning is usually derivation — the child's competences come from the parent. But
   * where `authorityBasis` is `inherent-sovereign`, the parent link records GEOGRAPHIC
   * containment ONLY, not derivation of authority. A tribal nation within the United States is
   * located within it without being a subdivision of it.
   *
   * Omitted only for `country`, `supranational`, `international` and `federal` records.
   */
  parentJurisdictionId?: string;
  /**
   * Where this jurisdiction's authority comes from. See `AuthorityBasis`. Optional; the
   * absence of the field means the ordinary "derived from parent" relationship.
   */
  authorityBasis?: AuthorityBasis;
  /*
   * The five *Scope fields answer ONE question: who administers or executes this function.
   * They do not say who legislates on it. See `legislativeCompetence`.
   */
  legalSystemScope: FunctionScope;
  policingScope: FunctionScope;
  courtScope: FunctionScope;
  prosecutionScope: FunctionScope;
  correctionalScope: FunctionScope;
  /**
   * Who may legislate on each function, where that differs from who administers it.
   *
   * Optional: in a unitary state the question is usually not interesting and the field is
   * omitted. In a federal state omitting it on a sub-national record is a research gap, not a
   * neutral default, and validation says so once coverage passes 'in-research'.
   */
  legislativeCompetence?: Partial<Record<InstitutionalFunction, LegislativeCompetence>>;
  temporalScope: TemporalScope;
  /** Required when temporalScope is not 'current'. */
  historicalPeriod?: string;
  coverage: CoverageState;
  sources: string[];
  /** Structural explanation only. Not a place for unsourced narrative. */
  notes?: string;
  status: ContentStatus;
}

/* -------------------------------------------------------------------------- */
/* Country modules (precondition A2)                                          */
/* -------------------------------------------------------------------------- */

/**
 * One module of a country dossier.
 *
 * `status` alone decides whether a route exists. A module that has not been researched to
 * publication standard stays `draft`, produces no route, appears in no sitemap and no
 * navigation, and must carry a `deferredReason` that is shown on the country hub — so a
 * reader can see what is missing rather than inferring that it does not exist.
 */
export interface CountryModuleContent {
  moduleId: CountryModuleId;
  /** Page title. Always names the country: "Law enforcement in France". */
  title: string;
  /** Reader-facing summary; also the meta description. */
  summary: string;
  blocks: Block[];
  sources: string[];
  status: ContentStatus;
  review: ReviewStatus;
  safetyReview: SafetyReview;
  updatedOn: string;
  reviewedOn?: string;
  /** ISO date the institutional facts on this module were checked against sources. */
  factsVerifiedOn?: string;
  temporalScope: TemporalScope;
  restrictedClaims?: RestrictedClaim[];
  /** Slugs of global guides this module should link to. */
  relatedGuides?: string[];
  uncertainty?: string[];
  /** Required when status is not 'published'. Rendered on the country hub. */
  deferredReason?: string;
}

export interface CountryDossier {
  /** ISO 3166-1 alpha-2. */
  countryCode: string;
  /** URL segment: the English country name, lowercased. */
  slug: string;
  name: string;
  /**
   * The name as it reads after a preposition, where it takes a definite article: "the United
   * States", "the Netherlands". Optional; falls back to `name`. Added by the US pilot, where
   * "Justice and public safety in United States" was ungrammatical.
   */
  articleName?: string;
  officialName?: string;
  /**
   * How to name this state's public bodies in the independence disclosure — "a French public
   * body", "a Swiss government body". Grammatical, not researched: it carries the correct
   * article and demonym so the notice reads naturally.
   *
   * Optional, and DATA rather than a lookup inside the reusable component (the finding F4 of the
   * country-scaling audit): a new country carries its own noun on its dossier instead of
   * requiring an edit to a shared map. The renderer falls back to a grammatical default
   * ("a government body of X") when it is absent, so omitting it is safe but unpolished — the
   * publication gate and the scaffold both require it for a new country.
   */
  independentBodyNoun?: string;
  /** Reader-facing summary of the hub page. */
  summary: string;
  /** The hub page body. */
  blocks: Block[];
  sources: string[];
  status: ContentStatus;
  review: ReviewStatus;
  safetyReview: SafetyReview;
  updatedOn: string;
  reviewedOn?: string;
  factsVerifiedOn?: string;
  modules: CountryModuleContent[];
  /** Jurisdiction record ids belonging to this country. */
  jurisdictionIds: string[];
  uncertainty?: string[];
}

export interface CountryModuleDefinition {
  id: CountryModuleId;
  /** URL segment under /countries/{country}/. Identical to `id` by rule — see the A2 review. */
  slug: string;
  title: string;
  shortTitle: string;
  /** The reader question this module answers. */
  purpose: string;
  /**
   * The global Tier 1 section this module relates to, for cross-linking only. It does NOT
   * nest the route: country modules live under /countries/{code}/, never under the global
   * section.
   */
  relatedSection?: SectionId;
}

/* -------------------------------------------------------------------------- */
/* Restricted claims (precondition A4)                                        */
/* -------------------------------------------------------------------------- */

/**
 * The nine claim categories the editorial policy restricts: the assertions most often made
 * from impression rather than evidence, and the most damaging when wrong.
 */
export const RESTRICTED_CLAIM_CATEGORIES = [
  /*
   * Added by the Germany pilot. The original nine were derived from claims about
   * institutions and their personnel; a claim about the *detained population* — prison
   * numbers, capacity, occupancy, overcrowding — had no category at all, despite being one
   * of the most frequently asserted and most frequently mis-sourced figures in this field.
   */
  'detention-capacity',
  'compensation',
  'crime-levels',
  'corruption',
  'institutional-effectiveness',
  'public-trust',
  'occupational-harm',
  'staffing',
  'political-control',
  'human-rights-performance',
] as const;
export type RestrictedClaimCategory = (typeof RESTRICTED_CLAIM_CATEGORIES)[number];

/**
 * A restricted claim may only be published as a fully specified record.
 *
 * Every field is required for a reason. The failure mode here is not a missing citation — it
 * is a citation that exists but does not support the claim at the scope, jurisdiction or date
 * asserted. `sourceScope`, `jurisdiction`, `metricPeriod` and `limitation` are what make that
 * checkable instead of assumed.
 */
export interface RestrictedClaim {
  id: string;
  category: RestrictedClaimCategory;
  /** The claim exactly as it is made to the reader. */
  statement: string;
  claimType: ClaimType;
  /** Minimum one. Journalism alone is never sufficient for a restricted claim. */
  sources: string[];
  /** What the cited source actually establishes — not what the claim needs it to. */
  sourceScope: string;
  /** ISO 3166-1 alpha-2, or 'INT'. */
  jurisdiction: string;
  temporalScope: TemporalScope;
  /** ISO date the claim was checked against the source. */
  verifiedOn: string;
  /** The year or period the figure describes. Required whenever the claim is a measurement. */
  metricPeriod?: string;
  /** Required. What the claim does not establish. */
  limitation: string;
}

/* -------------------------------------------------------------------------- */
/* Sources                                                                    */
/* -------------------------------------------------------------------------- */

/**
 * How fast the facts a source establishes change.
 *
 * Named for what the facts ARE rather than for a speed, because "high volatility" invites a
 * reader to think a fact is unreliable when what is actually true is that it belongs to a
 * dated competition. Three states earned their place from the recruitment corpus:
 *
 *   - `structural`: who recruits, which body trains, how the service is constituted. Changes
 *     when a statute changes.
 *   - `procedural`: entry routes, qualification types, training duration, probation shape.
 *     Changes when a policy changes — years, not decades.
 *   - `campaign`: anything anchored to a named competition or intake. An age window closing
 *     "at midnight on Thursday, 8th of February 2024" is not a rule about Irish policing.
 *
 * `fixed` was added later, and the reason is worth keeping. The three above are all windows: a
 * number of days after which somebody should read the source again. But a large part of this
 * corpus establishes facts that cannot change, because the source IS a dated instance — a
 * judgment of a named court on a named day, a statistical report for a stated period, a treaty as
 * adopted, a classical text. Article 9 of the Twelve Tables will not be amended. Scheduling it for
 * re-verification in 1095 days is a fake appointment, and leaving it unclassified hides it from
 * the programme entirely, which is worse.
 *
 *   - `fixed`: the facts this source establishes do not change, because the source is a published
 *     instance rather than a maintained page. No age-based schedule applies. This is NOT a claim
 *     that the URL will keep working — a `fixed` source whose health stops being `healthy` is
 *     overdue like any other, because a link that no longer serves the cited document cannot
 *     support a claim whatever the document's permanence.
 *
 * The rule for assigning it is deliberately conservative, because the two errors are not
 * symmetric: calling a maintained page `fixed` removes it from the queue for ever and a real
 * change goes unnoticed, while calling a fixed publication `structural` costs somebody a re-read
 * that finds nothing. So anything arguable is `structural`. A consolidated statute is
 * `structural` even where it has not been amended in decades, because the page is maintained to
 * reflect amendment; a gazette or an as-enacted PDF of the same Act is a harder call and is also
 * `structural` here, for the same reason.
 */
export const SOURCE_VOLATILITIES = ['structural', 'procedural', 'campaign', 'fixed'] as const;
export type SourceVolatility = (typeof SOURCE_VOLATILITIES)[number];

/**
 * Whether a source URL still serves the document that was cited.
 *
 * ---------------------------------------------------------------------------
 * `content-changed` WAS ABSENT UNTIL WAVE 47, AND THE REASON IT IS HERE NOW MATTERS
 * ---------------------------------------------------------------------------
 * Wave 41 left it out on purpose, and the reasoning was right at the time: "detecting it
 * reliably would mean distinguishing a changed cookie banner from a changed requirement, and a
 * full-page hash monitor that calls itself intelligence is worse than no monitor: it cries wolf
 * until it is ignored."
 *
 * Wave 47 built the thing that makes the distinction honest, and the value is admitted only
 * because all four of these are now true rather than planned:
 *
 *   1. Normalization removes what is not the document — scripts, styles, comments, whitespace,
 *      markup — and removes NOTHING on the grounds that it changes often. Dates and numbers
 *      survive, because on a recruitment page they are the content.
 *   2. Two observations are compared only when they are COMPARABLE: same source, same
 *      normalizer version, same content type, both actually content. Anything else is
 *      `not-comparable`, which is a real answer and is never reported as a change.
 *   3. A difference is compared against a baseline an EDITOR accepted, so the first sight of a
 *      source can never be a change, and nothing a robot observes writes this field.
 *   4. This value is set by a person, after looking. The monitor produces a queue entry; the
 *      queue entry produces a human decision; the human decision produces this.
 *
 * It means: the URL still resolves, and the document there is no longer the one that was
 * verified. It does NOT mean the platform knows what changed — that is an editorial question,
 * and `reviewPriority` marks the source overdue until a person answers it.
 */
export const SOURCE_HEALTH_STATES = [
  'healthy',
  'redirected',
  'unreachable',
  'archived',
  'content-changed',
  'no-longer-the-cited-document',
  'unknown',
] as const;
export type SourceHealth = (typeof SOURCE_HEALTH_STATES)[number];

/*
 * Type-only, and erased at build time. The scope model lives beside the code that resolves it
 * rather than here, because a scope's meaning is monitoring's business; this file needs only
 * its shape. Re-exported so content modules can name it without reaching into src/monitoring.
 */
import type { EvidenceScope, EvidenceScopeReason } from '../monitoring/surface';
export type { EvidenceScope, EvidenceScopeReason };

export interface SourceRecord {
  id: string;
  type: SourceType;
  title: string;
  /** The body responsible for the document, not the host that happens to serve it. */
  publisher: string;
  url?: string;
  /** ISO date or 'YYYY'. Required for sources supporting time-sensitive claims. */
  publishedOn?: string;
  accessedOn?: string;
  /**
   * ISO date the URL was confirmed to resolve to the cited document.
   * Mandatory whenever `url` is present — an unverified URL is not published.
   */
  verifiedOn?: string;
  /**
   * How that verification was performed.
   *
   * Forced by the France pilot. legifrance.gouv.fr and interieur.gouv.fr return HTTP 403 to
   * an automated request while serving the document normally to a browser, so a status-code
   * probe produces false negatives on exactly the most authoritative French sources — the
   * mirror of the false positives HTTP 200 produces elsewhere. Recording the method is what
   * keeps "verified" meaningful in both directions.
   *
   * `content-confirmed` is the only value meaning the document was actually read and
   * confirmed to say what the citation claims.
   */
  verificationMethod?: 'content-confirmed' | 'status-probe' | 'offline';
  /**
   * WHICH ROUTE performed the read that `verificationMethod` records.
   *
   * ---------------------------------------------------------------------------
   * THE GAP THIS CLOSES, WHICH THE COMMENT ABOVE HAD ALREADY DESCRIBED
   * ---------------------------------------------------------------------------
   * The paragraph above names the situation exactly: legifrance.gouv.fr and
   * interieur.gouv.fr "return HTTP 403 to an automated request while serving the document
   * normally to a browser". The platform's standing response is to stop asking and record the
   * limitation, and the prescribed editorial action for those hosts is, in the monitoring
   * policy's own words, "Re-read in a browser and update verifiedOn by hand".
   *
   * So a `content-confirmed` record on such a host can only have come from a person reading it.
   * And nothing anywhere said so. EIGHTEEN sources sit on hosts this repository documents as
   * refusing automated requests — eleven French legal texts carrying the whole of the French
   * oversight page, three Indonesian statutes, the Australian Constitution among them — and every
   * one of them claimed to have been read directly, on a host the same repository says cannot be
   * read directly by the means it uses. The claims are very probably true. They were also
   * unauditable, because the one fact that decides whether they are possible was not recorded.
   *
   * ---------------------------------------------------------------------------
   * WHY `unrecorded` IS A VALUE AND NOT AN ABSENCE
   * ---------------------------------------------------------------------------
   * The route cannot be reconstructed for records written before this field existed, and
   * guessing it would be worse than not knowing. So `unrecorded` is stated rather than implied:
   * it is counted by the access audit and bounded by a test, so it can shrink and cannot grow.
   * A previous wave learned what an unstated absence costs when 349 sources turned out to be
   * invisible to the freshness programme because nothing ever counted them.
   *
   * The combination that must never appear is `automated` together with `content-confirmed` on a
   * host documented as refusing automation. That record would not be incomplete; it would be
   * false, and a test refuses it.
   */
  retrievalRoute?: 'automated' | 'person-in-browser' | 'unrecorded';
  /** ISO 3166-1 alpha-2, or 'INT' for international instruments. */
  jurisdiction?: string;
  /**
   * For a source that is a TRANSLATION, its status. Forced by the Japan pilot.
   *
   * The Japanese Law Translation database (Ministry of Justice) states that its English texts
   * are "to be used solely as reference materials … with only the original Japanese texts
   * having legal effect". That is a machine-checkable fact the note field could only carry as
   * prose, and translation integrity is the whole point of the Japan phase — so the
   * distinction earns a structured, testable field.
   *
   * `not-a-translation` is the default meaning for a source in its own authoritative language
   * (most sources), and is left unset there. The value matters when a source is cited in a
   * language other than the one whose text has legal effect.
   */
  translationStatus?:
    'not-a-translation' | 'official-reference' | 'official-authoritative' | 'unofficial';
  /**
   * The language (BCP-47 / ISO 639) whose text has legal effect, where that differs from the
   * language cited. Recorded alongside `translationStatus` so a reader and a test can both see
   * that, e.g., a Japanese statute cited in English English is authoritative only in Japanese.
   */
  authoritativeLanguage?: string;
  /**
   * How fast what this source establishes changes.
   *
   * It began as a recruitment-only field, optional elsewhere on the reasoning that "most of the
   * corpus rests on constitutions and statutes whose volatility is not an interesting question".
   * That reasoning was wrong in a way that took a long time to surface: the re-verification
   * programme schedules from this field, so a source without it has no schedule, and 349 of 544
   * sources were in that position while the freshness audit reported a clean queue.
   *
   * Every source now carries it, and the audit fails if one does not. It stays optional in the
   * TYPE only because a required field would make every scaffold and fixture carry a guess; the
   * requirement is a test, which can explain itself.
   */
  volatility?: SourceVolatility;
  /**
   * Whether this source is enrolled in the content-monitoring programme.
   *
   * ---------------------------------------------------------------------------
   * WHY THIS FIELD EXISTS AT ALL
   * ---------------------------------------------------------------------------
   * It did not, and `monitoredSources()` keyed enrolment on `volatility` being set. That worked
   * for as long as the two coincided, and they coincided only because the same wave introduced
   * both: a source was classified when it was watched.
   *
   * Classifying the rest of the corpus broke the coincidence and showed what the coupling had
   * been hiding. Enrolling a source in monitoring costs a recurring HTTPS fetch, an accepted
   * baseline, and a place in the fail-closed publication check; classifying one for freshness
   * costs nothing and should apply to everything. Keying the expensive decision off the free one
   * meant a bookkeeping edit could enrol 337 sources in a network programme as a side effect.
   *
   * So enrolment is stated. Absence means not enrolled, and the monitoring plan audit prints the
   * unenrolled count rather than leaving it to be inferred — the same discipline the freshness
   * audit had to learn.
   */
  monitored?: true;
  /**
   * Whether the URL still serves the document, as last checked (Wave 41).
   *
   * DISTINCT FROM `verifiedOn`. `verifiedOn` is when the CONTENT was confirmed to say what the
   * citation claims; `health` plus `accessedOn` is when the URL was last checked to still
   * resolve to it. A page can be reachable and no longer say what it said.
   *
   * `accessedOn` is required whenever this is set — a health state with no date is a claim
   * about the present made from an unknown past.
   */
  health?: SourceHealth;
  /**
   * Required when `volatility` is `campaign`: what the campaign is anchored to.
   *
   * Wave 25.5 recorded campaign scope in prose inside `note`, which made it unenforceable —
   * an author who did not read the note could restate a campaign age window as a standing
   * rule. This makes the anchor a field, so a guard can require it.
   */
  campaignAnchor?: string;
  /**
   * What this source actually supports, and what it does not. The most important field
   * for accuracy: it stops a source being reused for a claim it does not cover.
   */
  note?: string;
  /**
   * Where MONITORING fetches, when that is not where the reader is sent (Wave 66).
   *
   * `url` stays the citation destination in every case. This field exists because a publisher's
   * front door and the page that states the cited fact are often not the same document: the
   * Austrian interior ministry's portal carries a news feed where its structure used to be
   * assumed to be, and the structure is on a stable sub-page.
   *
   * Constrained rather than trusted. `resolveTarget` requires HTTPS, the full SSRF policy, no
   * credentials, the same site as the citation or a subdomain of it, and a stated reason. A
   * target that fails any of those is refused and the source is observed at its citation URL.
   */
  observationUrl?: string;
  /** Why the alternate target supports the same evidence. Required whenever one is set. */
  observationUrlReason?: string;
  /**
   * The bounded region of the observed document whose text supports the cited use (Wave 66).
   *
   * Declarative data: a mode, a version, and plain anchor strings. Undeclared means the default
   * region rule, which is what every source used before this field existed.
   */
  evidenceScope?: EvidenceScope;
  /**
   * Why this source needs a scope region other than the default one.
   *
   * MONITORING METADATA, NOT READER-FACING. Required whenever `evidenceScope.mode` is anything but
   * the default, and refused otherwise — a rationale on a default-region source would be explaining
   * a decision nobody made. It is never rendered, never serialized into structured data, and never
   * reaches a client payload; guards hold all three.
   */
  evidenceScopeReason?: EvidenceScopeReason;
}

/* -------------------------------------------------------------------------- */
/* Renderable blocks                                                          */
/* -------------------------------------------------------------------------- */

export const CALLOUT_VARIANTS = [
  'note',
  'scope',
  'analysis',
  'uncertainty',
  'disputed',
  'safety',
] as const;
export type CalloutVariant = (typeof CALLOUT_VARIANTS)[number];

/**
 * Blocks carry no HTML. Inline links are written as `[text](/route)` and resolved by the
 * renderer against the route registry, which is what makes internal-link validation
 * possible without parsing rendered output.
 */
export type Block =
  | { kind: 'paragraph'; text: string; claim?: ClaimType; sources?: string[] }
  | { kind: 'list'; ordered?: boolean; items: string[] }
  | { kind: 'definitionList'; items: { term: string; description: string }[] }
  | { kind: 'callout'; variant: CalloutVariant; title: string; text: string };

/* -------------------------------------------------------------------------- */
/* Entities                                                                   */
/* -------------------------------------------------------------------------- */

export interface ImageRecord {
  id: string;
  title: string;
  /** The page establishing the licence — not a hotlink to the file. */
  sourceUrl: string;
  creator: string;
  /** Specific: 'CC BY-SA 4.0', 'Public domain (US, pre-1930)'. Never 'free to use'. */
  license: string;
  attribution: string;
  originalPublishedOn?: string;
  /** Often more important than the publication date. */
  depictedDate?: string;
  jurisdiction?: string;
  /** Describes what is visually present, for a reader who cannot see it. */
  alt: string;
  /** Supplies context the image cannot carry. Must not duplicate the alt text. */
  caption: string;
  /** 'verified' is required to render, and is set by a person, never by default. */
  verification: 'unverified' | 'verified';
}

export interface EntityBase {
  slug: string;
  title: string;
  shortTitle?: string;
  /** Plain language, <= 320 chars. Doubles as the meta description — one string, one meaning. */
  summary: string;
  entityType: EntityType;
  section: SectionId;
  /** Scope of the entity's claims. 'INT' for general/comparative material. */
  jurisdiction?: string[];
  temporalScope: TemporalScope;
  /** Required when temporalScope !== 'current'. */
  historicalPeriod?: string;
  parent?: string;
  children?: string[];
  /** Slugs. Minimum 2 for published entities — forces authors to find real relationships. */
  related: string[];
  /** SourceRecord ids. Minimum 1 for published entities. */
  sources: string[];
  status: ContentStatus;
  review: ReviewStatus;
  safetyReview: SafetyReview;
  updatedOn: string;
  /** Recorded once at first publication; never overwritten by an edit, never backdated. */
  publishedOn?: string;
  /** Required when review !== 'unreviewed'. */
  reviewedOn?: string;
  /** What we could not establish. Rendered to the reader. */
  uncertainty?: string[];
  images?: ImageRecord[];
}

export interface Misconception {
  claim: string;
  reality: string;
  note?: string;
}

/**
 * The concept-guide record.
 *
 * Required blocks are separate fields rather than a loose section array precisely so they
 * cannot be skipped: omitting the jurisdictional-variation block is a type error, not an
 * oversight.
 */
export interface Guide extends EntityBase {
  entityType: 'concept' | 'institution' | 'investigation-method' | 'forensic-discipline';
  /** The reader's question, in the reader's words. */
  question: string;
  /** Plain-language answer. First thing on the page, before history or elaboration. */
  definition: Block[];
  whyItExists: Block[];
  howItWorks: Block[];
  misconceptions: Misconception[];
  /** Jurisdictional variation. Drafted early, not appended at the end. */
  variation: Block[];
  rightsAndAccountability: Block[];
  furtherReading?: Block[];
  /** Glossary slugs defined inline on this page. */
  keyTerms?: string[];
  readingTimeMinutes: number;

  /* ------------------------------------------------------------------------
     Wave 4 additions, for RELATIONSHIP guides.
     ------------------------------------------------------------------------
     A relationship guide explains how levels of policing relate to one another,
     and its characteristic failure is generalising one country's arrangement
     into a rule. Typed examples make that checkable: the same `CountryExample`
     shape the institution registry uses, validated the same way, so a guide
     cannot assert a fact about a country the page cites no source for.

     `counterExamples` is the load-bearing one. "Federal country" does not imply
     "sub-national police", and "municipality" does not imply "municipal police
     force" — a comparative page that omits that is not merely incomplete, it is
     misleading in a specific and predictable direction.
     ------------------------------------------------------------------------ */

  /** Systems where the pattern this guide describes does operate. */
  countryExamples?: CountryExample[];
  /** Systems at the same level where it does NOT. Sourced, never rhetorical. */
  counterExamples?: CountryExample[];
  /** Institution-type slugs this guide explains the relationships between. */
  relatedInstitutions?: string[];
  /** ISO date the institutional facts were checked against sources. */
  factsVerifiedOn?: string;
}

export interface GlossaryTerm {
  slug: string;
  term: string;
  alternateTerms?: string[];
  /** One or two sentences, jurisdiction-neutral. */
  definition: string;
  expandedNote?: string;
  /** How the term's meaning shifts between systems. */
  jurisdictionNote?: string;
  /** Terms it is commonly confused with — the largest single source of reader error. */
  falseFriends?: string[];
  section: SectionId;
  related: string[];
  sources: string[];
  status: ContentStatus;
  review: ReviewStatus;
  updatedOn: string;
  reviewedOn?: string;

  /* ------------------------------------------------------------------------
     Wave 3 additions. Present ONLY on terms that carry a standalone route.
     ------------------------------------------------------------------------
     A glossary entry and a glossary PAGE are different objects. An entry is a
     definition a reader meets in passing; a page asserts that this platform has
     something to say about the concept. Most of the 32 terms are one or two
     sentences resting on a single source — correct for a glossary, and not a
     page. These fields are what a term must acquire to earn a route, and
     `validateGlossaryPublication` is what checks it acquired them.
     ------------------------------------------------------------------------ */

  /** The reader's question, in the reader's words. */
  question?: string;
  /**
   * Where the concept actually operates: the institutional and legal machinery
   * that gives it effect, as distinct from what the words mean.
   */
  context?: string;
  /**
   * Why the concept exists — the problem it was invented to solve. Kept separate
   * from `definition` so a page never has to pad the definition to feel complete.
   */
  purpose?: string;
  countryExamples?: CountryExample[];
  /** Institution-type slugs where this concept does its work. */
  relatedInstitutions?: string[];
  /** Profession slugs that apply or are bound by it. */
  relatedProfessions?: string[];
  /** What we could not establish. Rendered to the reader. */
  uncertainty?: string[];
  /** ISO date the institutional facts were checked against sources. */
  factsVerifiedOn?: string;
}

export interface CountryProfile {
  /** ISO 3166-1 alpha-2, uppercase in data, lowercased in URLs. */
  code: string;
  name: string;
  officialName?: string;
  region: string;
  /** An array because most real systems are mixed; forcing one value would itself be an error. */
  legalSystemFamilies: LegalSystemFamily[];
  coverage: CoverageState;
  plannedModules: CountryModuleId[];
  institutionPresence?: Partial<Record<string, PresenceState>>;
  note?: string;
  sources: string[];
}

/**
 * A worked example drawn from a researched country dossier.
 *
 * Added by Wave 2, and the field that does the most work on an institution or profession
 * page. The global pages describe a recurring institutional PATTERN; a country dossier
 * describes one state's actual arrangement. Without a typed link between them the reader
 * has no way to tell which is which, and the writer has every temptation to promote one
 * country's implementation into a general rule — the exact error the source-reuse rule
 * exists to prevent ("France has a gendarmerie" is not evidence about all gendarmeries).
 *
 * `countrySlug` must resolve to a PUBLISHED dossier; validation enforces it, so an example
 * can never point at a country the platform has not actually researched.
 */
export interface CountryExample {
  /** The dossier slug, e.g. 'france'. Must be published. */
  countrySlug: string;
  /**
   * What this country shows about the pattern — including where it DIVERGES from it.
   * Never a restatement of the general description with a country name attached.
   */
  note: string;
}

export interface Profession {
  slug: string;
  title: string;
  shortTitle?: string;
  summary: string;
  section: SectionId;
  /** The reader's question, in the reader's words. Required for a routed page. */
  question?: string;
  /** Why the role exists at all, as distinct from what it does day to day. */
  purpose?: string;
  /** Where the role sits: which institutions employ it and under whose authority. */
  institutionalContext?: string;
  responsibilities: string[];
  /** What the role can decide, and on whose authority. */
  decisionAuthority: string[];
  constraints: string[];
  oversight: string[];
  /** Structural description only — never country-specific entry requirements. */
  trainingRouteShape: string[];
  /*
   * WAVE 24 — career orientation.
   *
   * Added because the corpus had a mature institutional layer and no career layer: `police
   * academy`, `recruitment`, `career progression`, `physical fitness`, `shift work` and
   * `report writing` each occurred ZERO times across 148 guides and every reference record.
   * These four fields answer what the role is actually like, which the record could not.
   *
   * All four are STRUCTURAL and comparative, in the same sense as `trainingRouteShape`. The
   * prior decision recorded at the top of professions.ts — no salary, no staffing, no
   * country-specific entry requirements, because those are "the most common site of
   * fabrication" — survives unchanged. A country's requirements belong on a country module
   * with a jurisdiction and a dated official source, not here.
   */
  /** What the work setting is actually like: hours, teams, place, contact with the public. */
  workingEnvironment?: string[];
  /** Professional skills the role relies on, tied to standards rather than motivation. */
  skills?: string[];
  /** How careers in this role tend to be structured. Never a universal ladder. */
  careerProgressionShape?: string[];
  /** Adjacent roles a reader exploring this one should also look at, with why. */
  adjacentCareers?: string[];
  /** Professional ethics: the standards the role is held to beyond the law. */
  ethicsNote?: string;
  commonMisunderstandings?: string[];
  /** Required. Roles vary enormously between systems. */
  jurisdictionNote: string;
  /** Institution-type slugs this role works within. */
  relatedInstitutions?: string[];
  /** Other profession slugs it is worked alongside or confused with. */
  relatedProfessions?: string[];
  countryExamples?: CountryExample[];
  /** What we could not establish. Rendered to the reader. */
  uncertainty?: string[];
  sources: string[];
  status: ContentStatus;
  review: ReviewStatus;
  updatedOn: string;
  reviewedOn?: string;
  /** ISO date the institutional facts were checked against sources. */
  factsVerifiedOn?: string;
}

/**
 * The powers an oversight body may hold over the organisation it examines (Wave 7).
 *
 * These are the distinctions the Wave 7 function matrix showed are actually separable in law,
 * and separable is the point: Norway's Spesialenheten investigates crime and prosecutes it but
 * must reject a report disclosing no offence, so it holds `investigates-crime` and `prosecutes`
 * and not `receives-complaints`. New Zealand's IPCA holds `receives-complaints`,
 * `investigates-misconduct` and `recommends` and is forbidden by s 27 from `disciplines` and
 * `prosecutes`. A page that renders the union of those is wrong about both.
 *
 * The list is deliberately short. It is not a legal ontology — it is the set of claims that
 * oversight pages were found to overstate, each of which a scoped source can settle.
 */
export const OVERSIGHT_POWERS = [
  'receives-complaints',
  'investigates-misconduct',
  'investigates-crime',
  'prosecutes',
  'disciplines',
  'recommends',
  'inspects',
  'audits',
  'refers',
] as const;
export type OversightPower = (typeof OVERSIGHT_POWERS)[number];

/**
 * How well a power is established for a body.
 *
 * `not-established` is the value that earns this type its existence. It means the wave did not
 * reach a source, and it must NEVER be collapsed into `no` — "the statute withholds this" and
 * "we did not check" are different facts, and only one of them can be published as a limit on a
 * body's powers. A test asserts the two are rendered differently.
 */
export const POWER_SUPPORT_VALUES = [
  'yes',
  'no',
  'conditional',
  'partial',
  'not-established',
] as const;
export type PowerSupport = (typeof POWER_SUPPORT_VALUES)[number];

/**
 * How a non-English institution name reaches the reader (Wave 7).
 *
 * Forced by Denmark and Czechia. The Danish body's own English pages call it "the Police
 * Complaints Authority" while its Danish name carries "Uafhængige"; the Czech body's name
 * contains no word meaning "police" at all. Recording which of the three kinds of name is being
 * shown is what stops a convenient English phrase becoming the institution's identity.
 */
export type InstitutionNameStatus =
  /** The body's working language is English; there is nothing to translate. */
  | 'not-a-translation'
  /** The body itself publishes this English name. */
  | 'official-english'
  /** No official English name exists; this rendering explains rather than translates. */
  | 'explanatory';

/**
 * One oversight body, as evidence for an institution-family page (Wave 7).
 *
 * `CountryExample` carries prose. This carries the assertable facts behind the prose, so that a
 * test can check the page against the sources rather than against itself: whether each claimed
 * power has a source scoped to that body's own country, whether a historical body is being shown
 * as current, and whether the body's position matches what the page says about it.
 */
export interface OversightBodyProfile {
  /** Stable id, unique across the corpus. */
  id: string;
  /** The name in the body's own language, always rendered first. */
  nameOriginal: string;
  /** The English name, where one is shown. */
  nameEnglish?: string;
  nameStatus: InstitutionNameStatus;
  /** Why the English name could mislead, where it could. Rendered to the reader. */
  terminologyCaveat?: string;
  /** Dossier slug. Must be a published country. */
  countrySlug: string;
  /** ISO 3166-1 alpha-2, used to check that supporting sources are country-scoped. */
  jurisdiction: string;
  /** Inside or outside the organisation it examines. Position only, never independence. */
  posture: 'internal' | 'external';
  /** Whether its remit is policing, or something broader that includes policing. */
  policeSpecific: boolean;
  temporalScope: TemporalScope;
  /** Required when temporalScope is not 'current'. The body that replaced it. */
  supersededBy?: string;
  /** Required when temporalScope is not 'current'. ISO date. */
  supersededOn?: string;
  /** Powers, as established. Absent means the same as `not-established`. */
  powers: Partial<Record<OversightPower, PowerSupport>>;
  /** Source ids establishing the above. At least one must be scoped to `jurisdiction`. */
  sources: string[];
}

export interface InstitutionType {
  slug: string;
  title: string;
  shortTitle?: string;
  summary: string;
  section: SectionId;
  /** The reader's question, in the reader's words. Required for a routed page. */
  question?: string;
  /** Why societies create this kind of body, as distinct from what it does. */
  purpose?: string;
  /** What makes this type not the adjacent type. */
  distinguishingFeatures: string[];
  typicalMandate: string[];
  commonConfusions: string[];
  /**
   * How authority reaches this body: who governs it, who funds it, who may direct it.
   * Separate from `presenceNote` because "where it exists" and "who controls it" are
   * different questions, and conflating them is how a page implies that every body
   * bearing the same name answers to the same kind of authority.
   */
  governanceNote?: string;
  /** Which mechanisms examine this type of body, and the limits of that examination. */
  accountabilityNote?: string;
  /** Required. Where this type does and does not exist. */
  presenceNote: string;
  /**
   * Where an OVERSIGHT body sits relative to the institution it examines (Wave 5).
   *
   * Optional, and present only on oversight types. It exists because "internal" and
   * "external" is the first question worth asking about any body that reviews police, and
   * because leaving it in prose makes it unassertable: a page can describe a body at
   * length without ever saying whether it is part of the organisation it scrutinises.
   *
   * It records POSITION, not independence. A body can be external and still not be
   * independent — independence is a claim about statutory basis, appointment, removal and
   * budget, and it is made only where a source establishes it.
   */
  oversightPosture?: 'internal' | 'external' | 'mixed';
  /**
   * The bodies this family is evidenced by (Wave 7).
   *
   * Present only on oversight families. Where it is present, the page's country examples and
   * its powers prose are checked against it, which is what makes an overstated power a test
   * failure rather than an editing question.
   */
  oversightBodies?: OversightBodyProfile[];
  /** Historical background, where it is sourced. Never inferred from the present. */
  historyNote?: string;
  countryExamples?: CountryExample[];
  /**
   * Countries at the SAME geographic level that do NOT own this function.
   *
   * Added by Wave 3 for the sub-national policing cluster, where the failure mode is
   * specific and severe: a reader who sees "state police" explained with American,
   * Brazilian and Australian examples will conclude that having states implies having
   * state police. Nigeria has 36 states and no state police forces; Kenya has 47 counties
   * and policing is a national function. Those facts are not a footnote to the pattern —
   * they are what shows it is a pattern rather than a rule.
   *
   * Typed separately from `countryExamples` so the distinction survives editing and can be
   * asserted by test, rather than depending on a reader noticing a "but" in the prose.
   */
  counterExamples?: CountryExample[];
  /** Profession slugs typically found inside this institution type. */
  relatedProfessions?: string[];
  /** Other institution-type slugs it is adjacent to or confused with. */
  relatedInstitutions?: string[];
  /** What we could not establish. Rendered to the reader. */
  uncertainty?: string[];
  temporalScope: TemporalScope;
  historicalPeriod?: string;
  sources: string[];
  status: ContentStatus;
  review: ReviewStatus;
  updatedOn: string;
  reviewedOn?: string;
  /** ISO date the institutional facts were checked against sources. */
  factsVerifiedOn?: string;
}

export interface TimelineEntry {
  id: string;
  /** Negative for BCE. */
  year: number;
  /** As the source expresses it. */
  displayDate: string;
  title: string;
  description: string;
  region: string;
  /** Why it matters institutionally. */
  significance: string;
  claimType: ClaimType;
  /** Minimum 1, and every source must carry a verified URL or full bibliographic detail. */
  sources: string[];
  /** Dating disputes, contested attribution. */
  uncertainty?: string;
}

/* -------------------------------------------------------------------------- */
/* Type guards used by validation                                             */
/* -------------------------------------------------------------------------- */

export function isPublished(entity: { status: ContentStatus }): boolean {
  return entity.status === 'published';
}

export function isSafetySensitive(section: SectionId): boolean {
  return SAFETY_SENSITIVE_SECTIONS.includes(section);
}

/* -------------------------------------------------------------------------- */
/* Historical entities (Wave 18)                                              */
/* -------------------------------------------------------------------------- */

/*
 * WHY A NEW MODEL EXISTS, AND WHY IT IS THIS SMALL.
 *
 * The brief for Wave 18 required testing whether the existing temporal fields could carry
 * historical material before proposing anything. They cannot, and the gap is narrow and
 * specific: `TemporalScope` is `current | historical | mixed`, which records THAT something is
 * historical and nothing about WHEN. `ScheduledChange` models a known future legal change and
 * would be abuse to repurpose. `TimelineEntry` models a dated point, not a period a page covers.
 *
 * So exactly two things are added, each because the same problem recurred on nearly every page
 * researched rather than on one:
 *
 *   1. A PERIOD with its own precision. "Medieval Europe" is not one justice system and 451 BCE
 *      is not a date anyone can verify. A page has to say what span it covers and how firmly the
 *      boundaries are known, and the precision has to be a field rather than a caveat so it
 *      cannot be dropped in an edit.
 *
 *   2. A CONTINUITY CLAIM. Every historical page researched for this wave attracts the same
 *      reader assumption — that the body described is an early version of a modern institution —
 *      and in every case the honest answer was that no such relationship is established. Recording
 *      the modern counterpart a reader will think of, and what the evidence actually supports
 *      about it, is the single most useful field on a historical page.
 *
 * Deliberately NOT added: predecessor/successor edges, an institutional-lineage graph, or any
 * ontology of historical relations. Nothing in the researched material needed them, and a lineage
 * model would invite exactly the descent claims this wave exists to refuse.
 */

/** How firmly the boundaries of a period are known. */
export const PERIOD_PRECISIONS = ['exact', 'approximate', 'disputed'] as const;
export type PeriodPrecision = (typeof PERIOD_PRECISIONS)[number];

export interface HistoricalPeriod {
  /** Earliest year covered. Negative for BCE. */
  fromYear: number;
  /** Latest year covered. Negative for BCE. */
  toYear: number;
  /** As a source would express it — never a fabricated month or day. */
  display: string;
  precision: PeriodPrecision;
  /** Required where precision is not `exact`: what is uncertain and why. */
  datingNote?: string;
}

/** What the evidence supports about the link to a modern institution. */
export const CONTINUITY_RELATIONSHIPS = [
  'none-established',
  'contested',
  'documented',
] as const;
export type ContinuityRelationship = (typeof CONTINUITY_RELATIONSHIPS)[number];

export interface ContinuityClaim {
  /** The modern institution or function a reader will be tempted to connect this to. */
  modernCounterpart: string;
  relationship: ContinuityRelationship;
  /** Required. Why the relationship is what it is — never left to be inferred. */
  basis: string;
}

/** A routed historical page at /history/{slug}. */
export interface HistoryEntry {
  slug: string;
  title: string;
  shortTitle?: string;
  /** The reader's question, in the reader's words. */
  question: string;
  summary: string;
  period: HistoricalPeriod;
  /** Where. Explicit and narrow, because a region is not a legal system. */
  scope: string;
  /** At least one. The reader assumptions this page exists to answer. */
  continuity: ContinuityClaim[];
  definition: Block[];
  whatTheSourcesSay: Block[];
  whyItMatters: Block[];
  misconceptions: Misconception[];
  /** Required. Historical pages state their limits or they should not exist. */
  uncertainty: string[];
  furtherReading?: Block[];
  /** Guide slugs this contextualises. Never implies descent. */
  relatedGuides?: string[];
  sources: string[];
  status: ContentStatus;
  review: ReviewStatus;
  updatedOn: string;
  publishedOn?: string;
  reviewedOn?: string;
  factsVerifiedOn?: string;
  readingTimeMinutes: number;
}

/* -------------------------------------------------------------------------- */
/* Justice-system lifecycle (Wave 15)                                         */
/* -------------------------------------------------------------------------- */

/*
 * WHY A NEW MODEL EXISTS AT ALL.
 *
 * The brief for this wave offered a nine-term relationship vocabulary and told us to implement
 * it only if the existing models could not express what was needed. They express almost all of
 * it already: `relatedInstitutions` is performedBy, oversight guides are overseenBy, `related`
 * is relatedTo, `counterExamples` is contrastsWith, and the `review` fields are reviewedBy.
 *
 * One thing has no expression anywhere in the corpus: ORDER. Nothing records that one stage of
 * a justice system may come before another, and nothing records that it may not. That is the
 * whole of what this model adds, and it is deliberately the whole of it.
 *
 * `mayPrecede` is named for what it asserts. It does NOT say a case goes from one stage to the
 * next; it says the sequence is one a system may use. The distinction is the entire point of
 * the model, because the error it exists to prevent is a reader coming away with a single
 * universal path — police, prosecutor, jury, prison — that the rest of this corpus disproves.
 */

/** Stage of the educational lifecycle. Not a procedural code. */
export interface LifecycleStage {
  id: string;
  title: string;
  /** The reader's question this stage answers. */
  question: string;
  summary: string;
  /**
   * Whether a case necessarily passes through this stage.
   *
   * `false` here is a substantive claim about every system the corpus describes, so the stages
   * marked required are few.
   */
  required: boolean;
  /** Stages that MAY follow. Never an assertion that they do. */
  mayPrecede: string[];
  /** Ways a case leaves the model here rather than continuing. At least one, everywhere. */
  exits: string[];
  /** How systems differ at this stage — required, because they always do. */
  variation: string;
  /** Routes in this corpus that explain the stage. Validated against the registry. */
  explainedBy: string[];
}

/** A concern that applies across stages rather than sitting at one. */
export interface LifecycleLayer {
  id: string;
  title: string;
  summary: string;
  /** Stage ids, or 'all' where the layer genuinely applies throughout. */
  appliesTo: string[] | 'all';
  explainedBy: string[];
}

/* -------------------------------------------------------------------------- */
/* Scheduled change (resolves France finding F3)                              */
/* -------------------------------------------------------------------------- */

export const SCHEDULED_CHANGE_TYPES = [
  'amendment',
  'repeal',
  'replacement',
  'reorganization',
  'transfer-of-competence',
  'merger',
  'dissolution',
  'renaming',
  'jurisdiction-change',
  'planned',
  'unknown',
] as const;
export type ScheduledChangeType = (typeof SCHEDULED_CHANGE_TYPES)[number];

/**
 * How firm the change is. The model must not assume every announced reform takes effect.
 * Only `enacted-with-date` may be presented to a reader as something that *will* happen.
 */
export const CHANGE_CERTAINTIES = [
  'enacted-with-date',
  'announced',
  'proposed',
  'uncertain',
] as const;
export type ChangeCertainty = (typeof CHANGE_CERTAINTIES)[number];

export const SCHEDULED_CHANGE_STATUSES = [
  /** Enacted or announced, effective date still in the future. */
  'pending',
  /** The effective date has passed and affected content has been re-reviewed. */
  'taken-effect',
  /** Replaced by a later instrument before taking effect. */
  'superseded',
  /** Abandoned, repealed before commencement, or struck down. */
  'cancelled',
] as const;
export type ScheduledChangeStatus = (typeof SCHEDULED_CHANGE_STATUSES)[number];

/**
 * A known future change to law or institutional arrangement.
 *
 * Deliberately NOT a legislative-tracking system. It exists to stop one specific failure:
 * a page stating current law correctly, and still being wrong later because a repeal date was
 * already known when the page was written.
 *
 * The load-bearing rule is the staleness gate. Once `effectiveOn` has passed, a `pending`
 * change fails validation until someone records `reviewedAfterEffect` — so the build breaks
 * rather than the site quietly describing superseded law as current.
 */
export interface ScheduledChange {
  id: string;
  changeType: ScheduledChangeType;
  /** ISO date the change takes effect. */
  effectiveOn: string;
  enactedOn?: string;
  announcedOn?: string;
  /** Ids of entities, jurisdictions or country modules the change affects. Minimum one. */
  affectedEntityIds: string[];
  /** Ids of restricted claims the change affects. */
  affectedClaimIds?: string[];
  description: string;
  /** Minimum one. A scheduled change without authoritative support is not published. */
  sources: string[];
  certainty: ChangeCertainty;
  status: ScheduledChangeStatus;
  /** The change this one replaces, where applicable. */
  supersedes?: string;
  /**
   * ISO date on which affected content was re-reviewed against the new position. Required
   * once `effectiveOn` is in the past and the change is still `pending`.
   */
  reviewedAfterEffect?: string;
  notes?: string;
}

/* -------------------------------------------------------------------------- */
/* Named police institutions (Wave 36)                                        */
/* -------------------------------------------------------------------------- */

/**
 * The status of a NAMED institution, as opposed to the `temporalScope` of a type.
 *
 * Specified in Wave 35 (`docs/research/training-institution-architecture.md`) before any
 * entity existed, and adopted here unchanged. Two rules carry the weight:
 *
 *   1. A `historical` body must never render as current.
 *   2. An old name and a new name must never become two entities. A directory that
 *      double-counts is worse than one that is incomplete.
 *
 * `status-not-established` is deliberately NOT publishable. Knowing that a body existed is
 * not knowing whether it still does, and a directory that cannot tell the difference is the
 * stale directory the programme forbids.
 */
export const POLICE_INSTITUTION_STATUSES = [
  'active',
  'historical',
  'renamed',
  'merged',
  'replaced',
  'status-not-established',
] as const;
export type PoliceInstitutionStatus = (typeof POLICE_INSTITUTION_STATUSES)[number];

/**
 * The level of government an institution belongs to.
 *
 * NOT derived from the name. "Federal Police" in Germany, Belgium and Brazil denote
 * structurally different things, and `national` and `federal` are not synonyms: a national
 * force in a unitary state is the only police force there is, while a federal force in a
 * federation coexists with forces it does not command.
 */
export const POLICING_LEVELS = [
  'national',
  'federal',
  'state',
  'provincial',
  'regional',
  'municipal',
  'special-jurisdiction',
] as const;
export type PolicingLevel = (typeof POLICING_LEVELS)[number];

/**
 * What kind of policing body this is, by function rather than by title.
 *
 * `police-governance-body` exists because some of the most important institutions in a
 * policing system do not police: Japan's National Public Safety Commission and Finland's
 * National Police Board direct and supervise forces without being forces themselves, and
 * flattening them into "national police" would misdescribe both systems.
 */
export const POLICE_INSTITUTION_FAMILIES = [
  'national-police',
  'federal-police',
  'state-police',
  'provincial-police',
  'regional-police',
  'municipal-police',
  'gendarmerie',
  'criminal-investigation-agency',
  'transport-police',
  'border-or-coast-enforcement',
  'specialist-national-service',
  'police-governance-body',
] as const;
export type PoliceInstitutionFamily = (typeof POLICE_INSTITUTION_FAMILIES)[number];

/**
 * A NAMED police organisation.
 *
 * Distinct from `InstitutionType`, which is a taxonomy of KINDS of body ("gendarmerie",
 * "municipal police"). Wave 35 established why the two cannot share a model: a type has no
 * website, no operator and no operating status, and a named organisation is meaningless
 * without all three. Extending `InstitutionType` with those fields would have corrupted a
 * clean taxonomy to store something it was not built for.
 *
 * EVERY FIELD THAT MAKES A CLAIM IS SOURCED. `oversightNote`, `jurisdictionNote` and
 * `responsibilities` are the fields most likely to drift into invention, so the publication
 * gate requires sources and the tests check that a claim's scope does not exceed its
 * source's.
 */
/**
 * What kinds of training a police training institution provides.
 *
 * ---------------------------------------------------------------------------
 * THE DISTINCTION THIS VOCABULARY EXISTS TO HOLD
 * ---------------------------------------------------------------------------
 * "Police academy" is one phrase covering at least three different institutions. Norway's
 * Politihøgskolen teaches more continuing students than bachelor students; Germany's DHPol
 * teaches nobody at entry and exists for a master's degree taken mid-career; Denmark's
 * Politiskolen is an entry school. Publishing them under a single label would flatten the one
 * thing a reader most needs to know: whether this is where a career starts, or somewhere an
 * officer goes later.
 *
 * `academic-education` is deliberately separate from the training values. An institution can
 * teach police officers for years and award no academic qualification at all.
 */
export const TRAINING_FUNCTIONS = [
  /** Training that takes a person into the service. */
  'initial-training',
  /** Training for people who are already serving. */
  'in-service-training',
  /** Training aimed at command and senior appointment. */
  'leadership-training',
  /** Training in a defined discipline — forensics, explosives, investigation. */
  'specialist-training',
  /** Teaching leading to an academic qualification, stated as such by the institution. */
  'academic-education',
  /** Research published by the institution as one of its own functions. */
  'research',
] as const;
export type TrainingFunction = (typeof TRAINING_FUNCTIONS)[number];

/**
 * Whether an institution says it awards academic degrees IN ITS OWN RIGHT.
 *
 * Three values and not two, because "the page does not say" is the commonest true answer and is
 * not the same as "no". Wave 35 refused a degree claim for Politihøgskolen on exactly this
 * ground: the institution named bachelor and master programmes without describing its own
 * status, and inferring the status from the programme names would have been a guess.
 *
 * A degree awarded in one jurisdiction establishes NOTHING about recognition in another, and no
 * field here is capable of expressing equivalence.
 */
export const DEGREE_AWARD_STATES = [
  'awards-degrees',
  'does-not-award-degrees',
  'not-established',
] as const;
export type DegreeAwardState = (typeof DEGREE_AWARD_STATES)[number];

/**
 * Whether the institution recruits officers.
 *
 * Explicit, and required, because it is the single confusion most likely to hurt a reader. A
 * training provider is not a recruiting authority. Someone who reads an academy page as a way
 * into the service, applies to the academy, and hears nothing has been misled by our modelling
 * rather than by the institution.
 *
 * The expected value is `no`. `not-established` is honest where the page is silent.
 */
export const RECRUITING_AUTHORITY_STATES = ['no', 'yes-stated', 'not-established'] as const;
export type RecruitingAuthorityState = (typeof RECRUITING_AUTHORITY_STATES)[number];

/**
 * A named POLICE TRAINING INSTITUTION.
 *
 * ---------------------------------------------------------------------------
 * WHY THIS EXISTS NOW AND DID NOT BEFORE
 * ---------------------------------------------------------------------------
 * Wave 35 specified this model and refused to build it, because only three candidates of twelve
 * met the standard. Wave 43 re-ran the question and refused again, recording that the binding
 * constraint was access rather than effort. The threshold both waves set — twelve institutions
 * content-confirmed on official sources, across six or more systems, each with canonical name,
 * operator, official URL, active status and at least one training function — is unchanged, and
 * Wave 58 cleared it with twelve across twelve.
 *
 * It is a SEPARATE model from `PoliceInstitution` for the same reason `PoliceInstitution` is
 * separate from `InstitutionType`: the questions differ. A police force has a jurisdiction and a
 * level of government; a training institution has an operator and a set of functions, and
 * forcing either into the other's shape would lose the field that matters.
 *
 * ---------------------------------------------------------------------------
 * WHAT THIS MODEL CANNOT EXPRESS, ON PURPOSE
 * ---------------------------------------------------------------------------
 * There is no tuition field, no acceptance rate, no employment outcome, no ranking, no rating,
 * no intake figure and no course list. Every one of those was considered and rejected: they are
 * the fields that turn a reference work into a directory that sells places, and several of them
 * decay faster than this platform can re-check them.
 */
export interface TrainingInstitution {
  slug: string;
  /** The name in the language in which it is official. Never an English gloss. */
  officialName: string;
  /** An English rendering only where the institution itself supplies one. */
  englishName?: string;
  /** Only where the abbreviation appears in a source the record cites. */
  acronym?: string;
  /** ISO 3166-1 alpha-2, including the exceptionally reserved `EU`. */
  countryCode: string;
  countryName: string;
  /** The dossier slug, where this platform publishes one. */
  countrySlug?: string;
  /**
   * Who runs it, in the institution's own words.
   *
   * REQUIRED. An institution with no stated operator is not publishable, because "whose academy
   * is this" is the question that decides what the institution is — a police service's own
   * school, a ministry's, a university's, or a company's.
   */
  operator: string;
  /** The source establishing `operator`. Required: this is the field most likely to be guessed. */
  operatorSourceId: string;
  /** Where the operator is a body this platform already publishes, its slug. */
  operatorInstitutionSlug?: string;
  status: PoliceInstitutionStatus;
  summary: string;
  whatItIs: string;
  /** At least one, and asserted from the institution's own account of itself. */
  trainingFunctions: readonly TrainingFunction[];
  degreeAward: DegreeAwardState;
  /**
   * Who decides admission — present ONLY where the source mentions admission at all.
   *
   * Absent is the common case and means the question was not answered, not that anyone may
   * apply.
   */
  admissionsNote?: string;
  /** Whether this body recruits officers. See RECRUITING_AUTHORITY_STATES. */
  recruitingAuthority: RecruitingAuthorityState;
  officialUrl?: string;
  /** Required whenever `officialUrl` is set. */
  officialUrlSourceId?: string;
  /** What could not be established. Rendered to the reader. */
  uncertainty?: string[];
  sources: string[];
  contentStatus: ContentStatus;
  review: ReviewStatus;
  updatedOn: string;
  /** ISO date the institutional facts were checked against sources. Required to publish. */
  factsVerifiedOn: string;
}

/* -------------------------------------------------------------------------- */
/* Cross-system scope (Wave 69)                                              */
/* -------------------------------------------------------------------------- */

/**
 * The legal systems of the United Kingdom, which is three and not one.
 *
 * This platform already publishes three separate police recruitment systems on this basis —
 * England and Wales recruit under one national set of criteria, Police Scotland runs its own,
 * and Northern Ireland is a third — and the vocabulary is named here so that nothing quietly
 * collapses them. "UK-wide" is a statement about reach, never about uniform powers.
 */
export const LEGAL_SYSTEMS = ['england-and-wales', 'scotland', 'northern-ireland'] as const;
export type LegalSystem = (typeof LEGAL_SYSTEMS)[number];

/**
 * What defines a body's jurisdiction.
 *
 * Forced by three United Kingdom bodies that no territorial row can hold. British Transport
 * Police is defined by the railway ESTATE; the Civil Nuclear Constabulary by nuclear SITES and
 * the material they hold; the National Crime Agency by a SUBJECT MATTER. Calling any of them
 * territorial would be the single most misleading thing this registry could say about them, and
 * before this field existed the only alternative was a hardcoded list of their names.
 */
export const JURISDICTION_KINDS = ['territorial', 'estate', 'site', 'subject-matter'] as const;
export type JurisdictionKind = (typeof JURISDICTION_KINDS)[number];

/**
 * What kind of body it is, where the distinction is legally real.
 *
 * `police-force` and `specialist-constabulary` are both bodies of constables; a `crime-agency`
 * is not. The NCA's officers hold police powers only where the Director General has designated
 * them individually, which is a different thing from a force whose members are constables by
 * virtue of their office.
 */
export const POLICE_BODY_TYPES = [
  'police-force',
  'specialist-constabulary',
  'crime-agency',
] as const;
export type PoliceBodyType = (typeof POLICE_BODY_TYPES)[number];

/** One system, and what is actually established about the body's position in it. */
export interface SystemScopeNote {
  /** `all` where the statement is true of every system listed, rather than one of them. */
  system: LegalSystem | 'all';
  note: string;
  /** Source ids. Required — a claim about one legal system is exactly the kind that drifts. */
  sources: string[];
}

/**
 * A body whose jurisdiction crosses legal systems, or is not territorial at all.
 *
 * Present ONLY where the ordinary model misleads. An ordinary territorial force needs none of
 * this: it belongs to a system, its system has a comparison row, and the row answers the
 * questions the comparison asks. This exists for the bodies the comparison cannot hold.
 */
export interface SystemScope {
  kind: JurisdictionKind;
  bodyType: PoliceBodyType;
  /**
   * Every legal system in which the body operates, each independently evidenced.
   *
   * The union is DERIVED from this list rather than stored beside it — `unionName` turns
   * England and Wales plus Scotland into "Great Britain" — so a stored label can never disagree
   * with the systems it is supposed to summarise.
   */
  systems: readonly LegalSystem[];
  /** What the jurisdiction is drawn around: the estate, the sites, the subject matter. */
  definedBy: string;
  /** The instrument AND the provision. An Act name alone cannot carry an extent. */
  statutoryBasis: string;
  /** The extent of that provision, as the official consolidated text states it. */
  statutoryExtent: string;
  /** Where reach, powers or arrangements differ between systems. */
  systemNotes: readonly SystemScopeNote[];
  sources: string[];
}

/**
 * The name of the union of a set of legal systems.
 *
 * Derived, never stored, and this is the function that keeps Great Britain and the United
 * Kingdom apart. A body operating in England and Wales and in Scotland operates in Great
 * Britain; it does NOT operate in the United Kingdom, and the difference is Northern Ireland.
 */
export function unionName(systems: readonly LegalSystem[]): string {
  const set = new Set(systems);
  if (set.size === 3) return 'the United Kingdom';
  if (set.size === 2 && set.has('england-and-wales') && set.has('scotland')) {
    return 'Great Britain';
  }
  const names: Record<LegalSystem, string> = {
    'england-and-wales': 'England and Wales',
    scotland: 'Scotland',
    'northern-ireland': 'Northern Ireland',
  };
  return [...systems].map((system) => names[system]).join(' and ');
}

export interface PoliceInstitution {
  slug: string;
  /**
   * The name in the language in which it is official. Not an English gloss: An Garda
   * Síochána is not "the Irish Police", and Sûreté du Québec has no official English name.
   */
  officialName: string;
  /**
   * A widely used English rendering, where one exists and is NOT the official name. Never
   * invented, and never presented as the institution's own name.
   */
  englishName?: string;
  acronym?: string;
  /** ISO 3166-1 alpha-2, or a subdivision code such as 'GB-SCT' where the system is that. */
  countryCode: string;
  /** The name of the country or system, for readers and for the hub's grouping. */
  countryName: string;
  /**
   * The dossier slug, where this platform publishes one. Absent for systems with no dossier
   * — which is why it is optional rather than the primary key: the United Kingdom has no
   * dossier, and Police Scotland exists regardless.
   */
  countrySlug?: string;
  level: PolicingLevel;
  family: PoliceInstitutionFamily;
  status: PoliceInstitutionStatus;
  /**
   * Cross-system or non-territorial scope, where the ordinary model would mislead (Wave 69).
   *
   * Absent for every ordinary force. Present where a body's jurisdiction is an estate, a set of
   * sites or a subject matter, or where it crosses more than one legal system — the cases that
   * used to be handled by naming three institutions in a test.
   */
  systemScope?: SystemScope;
  /** One sentence. What this organisation is, in the reader's words. */
  summary: string;
  /** Longer. What the body is and what distinguishes it inside its own system. */
  whatItIs: string;
  /** The territory, estate or subject-matter it covers. Sourced. */
  jurisdictionNote: string;
  /** Broad responsibilities. Never tactics, never operational method. */
  responsibilities: string[];
  /** Which ministry, commission or authority it answers to. Only where sourced. */
  oversightNote?: string;
  /**
   * Former official names. ONE entity, not two: a rename never creates a second record, and
   * the test suite asserts that no alias is also a slug or an officialName elsewhere.
   */
  formerNames?: string[];
  /** Where `status` is `renamed`, `merged` or `replaced`, the slug that now carries it. */
  successorSlug?: string;
  /** The institution's own official web presence. Never a guessed domain, never a social profile. */
  officialUrl?: string;
  /** The source record establishing `officialUrl`. Required whenever `officialUrl` is set. */
  officialUrlSourceId?: string;
  /** Institution-TYPE slugs this organisation is an instance of. */
  relatedInstitutionTypes?: string[];
  relatedProfessions?: string[];
  /** Other named institutions in the same system, or its counterparts abroad. */
  relatedInstitutions?: string[];
  /** What could not be established. Rendered to the reader. */
  uncertainty?: string[];
  sources: string[];
  contentStatus: ContentStatus;
  review: ReviewStatus;
  updatedOn: string;
  /** ISO date the institutional facts were checked against sources. Required to publish. */
  factsVerifiedOn: string;
}

/* -------------------------------------------------------------------------- */
/* Police rank systems (Wave 37)                                              */
/* -------------------------------------------------------------------------- */

/**
 * One rank inside ONE system.
 *
 * `order` is the position in THIS system's own ordering and means nothing outside it. There
 * is deliberately no `equivalenceLevel`, no NATO-style code, and no field of any kind that
 * maps a rank in one country onto a rank in another — because no such mapping is true.
 * A Sergeant in Scotland, a Sergeant in New Zealand and a Sergeant in Japan occupy different
 * positions in differently shaped structures, and a field that invited the comparison would
 * be filled in eventually.
 *
 * `supervisory` is set only where the system itself states it. It is not inferred from where
 * a rank sits in the list, because "the rank above the entry rank supervises" is true in some
 * systems and false in others.
 */
export interface PoliceRank {
  /** The title in the language in which it is official. */
  title: string;
  /** An English rendering the SYSTEM ITSELF publishes. Never a translation invented here. */
  englishGloss?: string;
  /** Position in this system's own ordering; 1 is the most junior. Meaningless across systems. */
  order: number;
  /** The grouping the system itself uses — an escala, a ruolo, a category. */
  group?: string;
  /** What the system says about this rank. Never inferred from the name or the position. */
  note?: string;
  /** Set ONLY where a source states the rank carries supervision or command. */
  supervisory?: boolean;
}

/**
 * How ranks work in ONE police system.
 *
 * The record exists because Wave 24 established the four-way rank/role/specialisation/
 * assignment distinction and then deliberately stated no country's ladder — "rank structures
 * differ substantially and a general one would be wrong everywhere". Wave 37 supplies the
 * per-system detail that page refused to invent, and keeps the systems apart by construction.
 *
 * `ranks` MAY BE EMPTY. Some systems do not have a single ordered ladder: Norway's police
 * salary structure uses position codes, Berlin enters officers into separate career tracks at
 * different education levels, and Singapore runs schemes rather than one ladder. For those,
 * `insteadOfALadder` carries what the system has instead, and an empty `ranks` array is the
 * honest answer rather than a gap to be filled.
 */
export interface RankSystem {
  slug: string;
  /** The institution these ranks belong to, where this platform publishes it as an entity. */
  institutionSlug?: string;
  institutionName: string;
  countryCode: string;
  countryName: string;
  countrySlug?: string;
  title: string;
  /** The reader's question, in the reader's words. */
  question: string;
  summary: string;
  /** The shape of the structure: how many ranks, how they group, where authority changes. */
  structureNote: string;
  /** Ordered from most junior. Empty where the system has no single ladder. */
  ranks: PoliceRank[];
  /**
   * What the ordering of `ranks` actually represents, where it is NOT a promotion ladder.
   *
   * Forced by Spain. Ley Orgánica 9/2015 sets out four escalas and the categorías inside
   * them; it does not present the seven categorías as a single ladder. Rendering them under
   * the default "from the most junior rank upward" would have asserted a structure the
   * statute does not, while the page's own uncertainty note said the opposite — a
   * contradiction between the rendering and the caveat, which is exactly the failure mode the
   * programme's contradiction guards exist for.
   */
  orderNote?: string;
  /** Required when `ranks` is empty: what the system has instead of an ordered ladder. */
  insteadOfALadder?: string;
  /** Titles that track rank without being ranks — detective designations, for instance. */
  designationsNote?: string;
  /** Posts and appointments that are NOT ranks, where the system distinguishes them. */
  postsNote?: string;
  /**
   * Insignia, in words only.
   *
   * Never an image: a force's rank chart is normally a copyrighted work, and Wave 33 made the
   * image policy enforceable precisely so that a later wave could not quietly publish one.
   */
  insigniaNote?: string;
  /** What could not be established. Rendered to the reader. */
  uncertainty: string[];
  sources: string[];
  contentStatus: ContentStatus;
  review: ReviewStatus;
  updatedOn: string;
  factsVerifiedOn: string;
}

/* -------------------------------------------------------------------------- */
/* Policing structure, compared (Wave 38)                                     */
/* -------------------------------------------------------------------------- */

/**
 * The five structural questions this platform asks of every policing system.
 *
 * They are QUESTIONS ABOUT FUNCTION, not about names — which is the first rule `/comparisons`
 * sets for any comparison published here. "Is there a gendarmerie?" means "is there a force
 * with military status doing police work", not "is there a body called a gendarmerie".
 *
 * The set is deliberately small and deliberately closed. A comparison that grows a new column
 * whenever a country turns out to be interesting stops being a comparison and becomes a
 * collection of footnotes.
 */
/**
 * The seven questions the fourth comparison asks.
 *
 * Every one is answerable from what the four published border modules already establish, which is
 * condition 3 of the comparison gate. None asks what a body DOES — only what exists and where it
 * sits — because those pages establish institutional structure and refuse enforcement practice.
 *
 * `legalForm` is first because it is the question a reader does not know they need. "Border agency"
 * invites the picture of a separate organisation, and of the four systems compared only one is: a
 * body corporate, an agency established in a department, a force within a department, and a federal
 * police force are four different things wearing one English phrase.
 */
export const BORDER_STRUCTURE_QUESTIONS = [
  'legalForm',
  'customsBody',
  'immigrationAdministration',
  'betweenPorts',
  'maritime',
  'biosecurity',
  'unionDimension',
] as const;
export type BorderStructureQuestion = (typeof BORDER_STRUCTURE_QUESTIONS)[number];

/** One answer, for one country, to one border-structure question. */
export interface BorderStructureAnswer {
  state: PresenceState;
  /** What the source actually establishes. Required — a bare state is not an answer. */
  note: string;
  /** Source ids. Required for every state except `unknown`. */
  sources: string[];
}

/**
 * How one country's border arrangements are structured, in a form that can be compared.
 *
 * NO score, NO rank, NO count of how "integrated" a border is. The apparatus exists so a reader can
 * see four systems side by side without a number implying one of them is better arranged.
 */
export interface BorderStructure {
  countrySlug: string;
  /** ISO 3166-1 alpha-2. */
  countryCode: string;
  countryName: string;
  summary: string;
  answers: Record<BorderStructureQuestion, BorderStructureAnswer>;
  /** Where the comparison's frame does not fit this system, said in that system's terms. */
  asymmetryNote?: string;
  factsVerifiedOn: string;
}

export const POLICING_STRUCTURE_QUESTIONS = [
  'nationalForce',
  'federalForce',
  'subNationalForces',
  'municipalForces',
  'gendarmerie',
] as const;
export type PolicingStructureQuestion = (typeof POLICING_STRUCTURE_QUESTIONS)[number];

/**
 * One answer, for one country, to one structural question.
 *
 * `state` uses the existing `PresenceState` vocabulary rather than a new one. `unknown` is a
 * first-class answer and by far the most important: a comparison whose every cell is filled is
 * a comparison someone has guessed at. `different-function` carries the cases where the honest
 * answer is neither yes nor no — Belgium's single integrated service with a federal and a local
 * level is not "a national force" and is not "no national force".
 */
export interface PolicingStructureAnswer {
  state: PresenceState;
  /** What the source actually establishes. Required — a bare state is not an answer. */
  note: string;
  /** Source ids. Required for every state except `unknown`. */
  sources: string[];
}

/**
 * How one country's policing is structured, in a form that can be compared.
 *
 * There is NO score, NO rank and NO count of "how decentralised" a system is. The whole
 * apparatus exists to let a reader see several systems side by side without a number implying
 * that one of them is better organised than another.
 */
/* -------------------------------------------------------------------------- */
/* Prosecution structures (Wave 72)                                          */
/* -------------------------------------------------------------------------- */

/**
 * The five structural questions the second comparison asks.
 *
 * Chosen because the thirty-two prosecution modules already answer them from primary sources,
 * and because together they separate arrangements that the English word "prosecutor" hides.
 * Italy's magistrate-prosecutor, Portugal's autonomous service, Austria's chain of instruction
 * ending in a minister, Poland's Prosecutor-General who IS the Minister of Justice, and the
 * United States' elected county attorney are five different institutions sharing one noun.
 *
 * The first three are deliberately overlapping rather than one "where does it sit" field. A
 * single enumerated placement would force a choice on systems that genuinely occupy two
 * positions at once — Austria's service is constitutionally an organ of the ordinary judiciary
 * AND bound by instructions terminating in the executive — and forcing that choice is how a
 * comparison starts lying. Three presence questions let a system answer yes to more than one,
 * and `different-function` carries the cases where neither yes nor no is honest.
 */
export const PROSECUTION_QUESTIONS = [
  'singleNationalService',
  'insideJudiciary',
  'underJusticeMinistry',
  'constitutionallyAutonomous',
  'directsInvestigation',
] as const;
export type ProsecutionQuestion = (typeof PROSECUTION_QUESTIONS)[number];

/** One answer, for one system, to one structural question. */
export interface ProsecutionStructureAnswer {
  state: PresenceState;
  /** What the source actually establishes. Required — a bare state is not an answer. */
  note: string;
  /** Source ids. Required for every state except `unknown`. */
  sources: string[];
}

/**
 * How one system's prosecution is arranged, in a form that can be compared.
 *
 * As with the policing comparison: no score, no rank, and no system described as better
 * organised than another. `unknown` is a first-class answer and appears often here on purpose —
 * several dossiers state explicitly that they did not research the minister's power to instruct
 * in an individual case, and a comparison that filled those cells would be inventing the most
 * contested fact in the whole subject.
 */
export interface ProsecutionStructure {
  countrySlug: string;
  countryCode: string;
  countryName: string;
  /** One sentence a reader could take away on its own. */
  summary: string;
  answers: Record<ProsecutionQuestion, ProsecutionStructureAnswer>;
  /** Where the system departs from its own general pattern, or from its neighbours. */
  asymmetryNote?: string;
  factsVerifiedOn: string;
}

/* -------------------------------------------------------------------------- */
/* Oversight structures (Wave 78)                                            */
/* -------------------------------------------------------------------------- */

/**
 * The four structural questions the third comparison asks.
 *
 * Chosen because the thirty-two published oversight modules already answer them, and because
 * together they separate arrangements that the English word "oversight" hides completely. An
 * inspection générale inside the French police, a Danish authority independent of both the police
 * and the prosecution, a Brazilian constitutional council with disciplinary power over judges, and
 * a German right to petition parliament are four unrelated institutions that a single English noun
 * presents as one category.
 *
 * `coversWholeState` is the question this comparison exists for. Seven of the eight oversight
 * modules that had been deferred gave the same reason: oversight in that country is not national.
 * Once that is true of a quarter of the corpus it is not a gap in the data, it is a fact about the
 * subject — and a comparison that did not ask it would present a federal inspector general and a
 * national ombudsman as the same kind of answer.
 *
 * As with the two comparisons before it: no score, no rank, and no system described as better
 * overseen than another. The existence of an oversight body is a fact about institutional design
 * and is not evidence about results, which is why no question here asks how well anything works.
 */
export const OVERSIGHT_QUESTIONS = [
  'externalPoliceComplaints',
  'generalOmbudsman',
  'judicialCouncil',
  'coversWholeState',
] as const;
export type OversightQuestion = (typeof OVERSIGHT_QUESTIONS)[number];

/** One answer, for one system, to one structural question. */
export interface OversightStructureAnswer {
  state: PresenceState;
  /** What the cited source actually establishes, or why the cell is not filled. Required. */
  note: string;
  /** Source ids. Required for every state except `unknown`. */
  sources: string[];
}

/**
 * How one system's oversight is arranged, in a form that can be compared.
 *
 * `unknown` is far commoner here than in the two earlier comparisons, and the reason is worth
 * stating rather than apologising for. A cell is filled only where the module's OWN cited sources
 * carry the claim. Several of the earlier country pilots name their oversight bodies accurately
 * while citing one constitution for a page that also describes a human-rights commission, an
 * anti-corruption agency and a police-complaints authority — bodies the constitution does not
 * establish and which those pages say, in terms, were reached through secondary reading.
 *
 * Those pages are not wrong. But a comparison cell is a claim made in a new place, and restating a
 * secondary-sourced sentence inside a table would launder it into something that looks like the
 * primary-sourced cell beside it. So the cell stays empty and the note says why — which makes this
 * comparison, as a by-product, a map of where the oversight corpus rests on primary sources.
 */
export interface OversightStructure {
  countrySlug: string;
  countryCode: string;
  countryName: string;
  /** One sentence a reader could take away on its own. */
  summary: string;
  answers: Record<OversightQuestion, OversightStructureAnswer>;
  /** The level the described bodies actually reach, where it is narrower than the state. */
  scopeNote?: string;
  factsVerifiedOn: string;
}

export interface PolicingStructure {
  countrySlug?: string;
  countryCode: string;
  countryName: string;
  /** One sentence a reader could take away on its own. */
  summary: string;
  answers: Record<PolicingStructureQuestion, PolicingStructureAnswer>;
  /**
   * Where the country departs from its own general pattern.
   *
   * Required to exist as a field because smoothing asymmetry away for a prettier table is the
   * single most likely way this comparison goes wrong: some Länder differ, some autonomous
   * communities differ, a territory may be policed under contract by a force belonging to
   * someone else.
   */
  asymmetryNote?: string;
  /** Named institutions in this system that this platform publishes. */
  institutionSlugs?: string[];
  factsVerifiedOn: string;
}

/* -------------------------------------------------------------------------- */
/* Police heritage: museums, archives and collections (Wave 39)               */
/* -------------------------------------------------------------------------- */

/**
 * What kind of heritage institution this is.
 *
 * `museum` and `archive` are deliberately separate, and the distinction is load-bearing rather
 * than pedantic. A museum collects objects and interprets them for a public; an archive keeps
 * records and makes them available for research. The National Archives holds police records for
 * four forces and interprets nothing; the Victoria Police Museum interprets and holds no
 * force's records. Conflating them would misdescribe both and would tell a researcher to go to
 * the wrong building.
 *
 * `collection` covers the in-between case that turns out to be common: a body of material held
 * by a police service itself, publicly accessible, that does not describe itself as either.
 */
export const HERITAGE_INSTITUTION_KINDS = [
  'museum',
  'archive',
  'collection',
  'photographic-archive',
] as const;
export type HeritageInstitutionKind = (typeof HERITAGE_INSTITUTION_KINDS)[number];

/**
 * WHO owns and runs a heritage institution — which turns out to be the most surprising field.
 *
 * Three answers appear in a corpus of thirteen. The RCMP Heritage Centre is, in the Government
 * of Canada's own words, "a non-profit organization, not owned, operated, or funded by the
 * RCMP". Denmark's Politimuseet was transferred to the national police in 2013 and is a state
 * museum. Finland's Police Museum is part of the Police University College. A reader who
 * assumes a police museum is run by the police will be wrong about a third of these.
 */
export const HERITAGE_OPERATOR_KINDS = [
  'police-service',
  'government-body',
  'training-institution',
  'independent-non-profit',
  'status-not-established',
] as const;
export type HeritageOperatorKind = (typeof HERITAGE_OPERATOR_KINDS)[number];

/**
 * A real, verified heritage institution.
 *
 * NOTHING HERE IS INVENTED, AND THE FIELDS ARE CHOSEN SO THAT INVENTION WOULD BE VISIBLE.
 * There is no rating, no "must-see", no visitor count presented as current, and no ticket link
 * of any kind. Opening hours and admission prices are deliberately absent: they change without
 * notice and this platform has no freshness architecture that could keep them true.
 */
export interface HeritageInstitution {
  slug: string;
  /** The name in the language in which it is official. */
  officialName: string;
  /** An English rendering where one exists and is not the official name. */
  englishName?: string;
  countryCode: string;
  countryName: string;
  countrySlug?: string;
  kind: HeritageInstitutionKind;
  operatorKind: HeritageOperatorKind;
  /** Who operates it, named. Sourced. */
  operator: string;
  summary: string;
  /** What it preserves, in its own terms where possible. */
  whatItPreserves: string;
  /** The span and subject of its police-history holdings, where established. */
  scopeNote: string;
  /** Town or city. Never a full street address — this is not a visitor directory. */
  location?: string;
  /**
   * Public access AS OFFICIALLY STATED, with no hours and no prices.
   *
   * Carries a date because access changes: the Garda Museum closed to the public in June 2026
   * for the duration of Ireland's EU Presidency. A page that said "open to the public" without
   * a date would have been wrong within months of being written.
   */
  accessNote?: string;
  /** Named police institutions whose history this body holds. */
  relatedInstitutions?: string[];
  officialUrl?: string;
  officialUrlSourceId?: string;
  /** What could not be established. Rendered to the reader. */
  uncertainty: string[];
  sources: string[];
  contentStatus: ContentStatus;
  review: ReviewStatus;
  updatedOn: string;
  factsVerifiedOn: string;
}

/* -------------------------------------------------------------------------- */
/* Official recruitment destinations (Wave 44)                                */
/* -------------------------------------------------------------------------- */

/**
 * What KIND of thing an official recruitment destination is.
 *
 * The distinctions here are the ones the platform keeps getting wrong elsewhere, made typed:
 *
 *   - A TRAINING INSTITUTION IS NOT A RECRUITING AUTHORITY. Politihøgskolen admits students to
 *     a degree; the Norwegian police employs officers. Someone reading an admissions page has
 *     not read a recruitment page, and a registry that files both under "recruitment" tells
 *     them they have.
 *   - A NATIONAL SERVICE IS NOT AN EMPLOYER. joiningthepolice.co.uk publishes criteria for 43
 *     separate forces and employs nobody.
 *   - A REFERRAL IS NOT A DESTINATION. The Northern Ireland Policing Board points at a
 *     recruitment site; it is not one.
 *   - A CAMPAIGN DOCUMENT IS NOT A STANDING PAGE. The 2024 Garda booklet describes one closed
 *     competition.
 */
export const RECRUITMENT_DESTINATION_KINDS = [
  'force-recruitment-portal',
  'national-recruitment-service',
  'training-institution-admissions',
  'governance-referral',
  'campaign-document',
] as const;
export type RecruitmentDestinationKind = (typeof RECRUITMENT_DESTINATION_KINDS)[number];

/**
 * One official place a person can go to find out about joining a police service.
 *
 * IT IS NOT A VACANCY, AND THE MODEL CANNOT EXPRESS ONE. There is no `openingDate`, no
 * `closingDate`, no `status`, no `vacancyCount` and no `salary`, because Wave 44 declined the
 * live-vacancy pilot — see docs/research/wave-44-vacancy-decision.md. Adding any of those
 * fields would be the visible architectural change that decision requires.
 */
export interface RecruitmentDestination {
  id: string;
  kind: RecruitmentDestinationKind;
  /** What a reader would call it. */
  title: string;
  /** The body that publishes it, named. */
  publisher: string;
  /** ISO 3166-1 alpha-2, or a subdivision code where the system is that. */
  countryCode: string;
  countryName: string;
  countrySlug?: string;
  /** The police organisation this destination recruits for, where this platform publishes it. */
  institutionSlug?: string;
  /** The source record establishing the URL and what the page says. Required. */
  sourceId: string;
  /** What a reader will find there, and what they will not. */
  whatItCovers: string;
  /** Who the employer would be, where that is established. Never inferred from the publisher. */
  employerNote?: string;
  /** Required. What this destination does not establish. */
  limits: string[];
}

/*
 * ---------------------------------------------------------------------------
 * THE COMMERCE BOUNDARY (Wave 45)
 * ---------------------------------------------------------------------------
 * Two vocabularies, and the split between them is the whole design.
 *
 * `ProhibitedCommerceCategory` is PUBLISHED. It is the list of things this platform will never
 * sell, recommend, rank, review or link to for purchase, and it is rendered on the editorial
 * policy page so a reader can hold the platform to it. A boundary nobody can see is a boundary
 * nobody can enforce.
 *
 * The assessment of what might one day be SAFE is not here and must not come here. It lives in
 * docs/research/safe-commerce-opportunity-map-wave-45.md, because an opportunity rating is
 * internal strategy, and strategy in `src/content/` is one careless import away from a page.
 *
 * There is deliberately no `SafeCommerceCategory` type. Nothing is being sold, so a registry of
 * sellable categories would be a product catalogue with the products left out — which is the
 * shape a fake catalogue takes when it is added later.
 */
export const COMMERCE_PROHIBITION_GROUNDS = [
  'weapon',
  'restraint',
  'protective-equipment',
  'surveillance',
  'entry-and-bypass',
  'impersonation',
  'assessment-integrity',
] as const;
export type CommerceProhibitionGround = (typeof COMMERCE_PROHIBITION_GROUNDS)[number];

export interface ProhibitedCommerceCategory {
  id: string;
  /** The category as a reader would name it, not as a supplier would. */
  label: string;
  ground: CommerceProhibitionGround;
  /** Why, in one sentence a reader can check the platform against. */
  reason: string;
}

/**
 * The labels a paid relationship would have to carry if one ever existed.
 *
 * Declared now, while nothing is paid, and guarded so that none of them can appear on a
 * published page. A "Sponsored" label with no sponsor behind it is a lie in the direction
 * nobody guards against: it makes an unpaid recommendation look bought, and it trains a reader
 * to ignore the label when it eventually means something.
 */
export const DISCLOSURE_LABELS = [
  'Affiliate link',
  'Sponsored',
  'Advertisement',
  'Provided by partner',
] as const;
export type DisclosureLabel = (typeof DISCLOSURE_LABELS)[number];
