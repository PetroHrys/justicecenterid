/**
 * The publication-safety vocabulary.
 *
 * ---------------------------------------------------------------------------
 * WHY THIS IS NOT SOURCE HEALTH
 * ---------------------------------------------------------------------------
 * `SourceHealth` answers "does this URL still serve the document we cited". `PublicationState`
 * answers "may a reader still be shown this claim as current". They look similar and they are
 * not the same question, and collapsing them would be the central design error of this
 * programme.
 *
 * A source can be perfectly healthy while the claim resting on it is out of lease — nobody has
 * re-read it in two years. A source can be unreachable for a week while the claim stays
 * publishable, because a transient outage is not evidence about the document. One is about the
 * evidence; the other is about what we are entitled to say.
 *
 * So they are separate types, in separate modules, and a guard asserts neither imports the
 * other's state vocabulary.
 *
 * ---------------------------------------------------------------------------
 * THE ASYMMETRY, IN THE TYPE SYSTEM
 * ---------------------------------------------------------------------------
 * Automation may REVOKE. Only a person may ACCEPT. That is not a convention here — the two
 * actions are different types (`RevocationEvent`, `AcceptanceEvent`), produced by different
 * files, carried in different artefacts, and the transition function will not take an
 * acceptance from an automated actor. A robot that can grant itself trust is a robot that can
 * decide a source changed and then decide it did not matter.
 */

/**
 * What a reader may be shown.
 *
 * Only states the product can truthfully establish. Deliberately absent: `verified`, `live`,
 * `up-to-date`, `checked` — every one of which would be a claim about the present made from an
 * observation in the past.
 */
export const PUBLICATION_STATES = [
  /** Within lease, evidence accepted, nothing outstanding. The only state that may read as current. */
  'confirmed',
  /** Within lease, but past the warning boundary. Still presentable; the boundary is disclosed. */
  'confirmation-expiring',
  /** Evidence changed, or a human decision is outstanding. Never presentable as current. */
  'awaiting-review',
  /** Evidence could not be confirmed beyond the policy's tolerance. Not the same as changed. */
  'unavailable',
  /** Deliberately taken down by an editor. Terminal until an editor restores it. */
  'withdrawn',
  /** True of a stated past period, and presented as such. A closed competition lives here. */
  'historical',
  /** No lease has ever been established. The state of content before this system sees it. */
  'unknown',
] as const;
export type PublicationState = (typeof PUBLICATION_STATES)[number];

/**
 * Whether a state may be presented to a reader as a current, positive claim.
 *
 * Exactly two may. This predicate is the single place that decides, so a new state cannot
 * quietly become presentable by being added to the union.
 */
export function mayPresentAsCurrent(state: PublicationState): boolean {
  return state === 'confirmed' || state === 'confirmation-expiring';
}

/** Why a state was reached. Machine-readable, bounded, and never free text. */
export const REASON_CODES = [
  'lease-active',
  'lease-warning-boundary',
  'lease-expired',
  'evidence-changed',
  'evidence-destination-changed',
  'evidence-unavailable-beyond-policy',
  'evidence-never-established',
  'evidence-not-comparable',
  'observation-inconclusive',
  'editor-withdrew',
  'editor-accepted',
  'editor-restored',
  'declared-historical',
  'dependency-unsatisfied',
  'manifest-unusable',
] as const;
export type ReasonCode = (typeof REASON_CODES)[number];

/**
 * The policy that decided a lease. Versioned so that changing a duration is a visible,
 * auditable event rather than a silent reinterpretation of every existing lease.
 */
export const POLICY_VERSION = 'publication-policy-1';

/**
 * How long a confirmation supports a positive claim, by the volatility of the evidence.
 *
 * DELIBERATELY SHORTER than the freshness review windows in `src/content/freshness.ts`, and the
 * difference is the point. Freshness asks "when should someone re-read this"; a lease asks
 * "how long may we keep saying it". The second must expire first, or the queue would be telling
 * an editor to re-read something the site had already stopped vouching for.
 */
export const LEASE_DAYS: Record<string, number> = {
  campaign: 45,
  procedural: 270,
  structural: 730,
};

/** Fraction of a lease after which the state becomes `confirmation-expiring`. */
export const LEASE_WARNING_FRACTION = 0.8;

/**
 * The longest a lease may run under any policy.
 *
 * A ceiling rather than a derived value, because the failure this guards is a policy edit that
 * makes a lease effectively permanent. `docs/publication/fail-closed-definition.md` §4 explains
 * why a permanent lease is indistinguishable from having no lease at all.
 */
export const MAX_LEASE_DAYS = 1095;

/**
 * How many consecutive runs a source may be unobservable before its dependants are revoked.
 *
 * Not one. A single 403 or timeout says something about our access and nothing about the
 * document, and revoking on it would let a publisher's bad afternoon take down a page. Three
 * consecutive weekly runs is roughly three weeks of silence, which is a fact about the source.
 */
export const UNAVAILABILITY_THRESHOLD_RUNS = 3;

/** Evidence a person accepted, and the moment they accepted it. */
export interface AcceptedEvidence {
  sourceId: string;
  /** The fingerprint an editor accepted. Absent for availability-only evidence. */
  fingerprint?: string;
  normalizerVersion?: string;
  /** The accepted currency signal, for evidence read through the provision model (Wave 133). */
  currencyDigest?: string;
  /** ISO date an editor accepted it. The lease runs from here. */
  acceptedOn: string;
  /** Volatility of the underlying source, which selects the lease duration. */
  volatility: string;
}

/**
 * The right to keep presenting a claim as current, for a bounded time.
 *
 * There is no permanent lease and no way to express one: `expiresOn` is required, and
 * `leaseFor` clamps it to `MAX_LEASE_DAYS`.
 */
export interface EvidenceLease {
  sourceId: string;
  /** Content that depends on this evidence. */
  contentId: string;
  /** ISO date confirmation began — the editor's acceptance. */
  confirmedOn: string;
  /** ISO date after which this evidence no longer supports a positive state. */
  expiresOn: string;
  /** ISO date from which the state becomes `confirmation-expiring`. */
  warnsFrom: string;
  policyVersion: string;
  /** Days the policy allowed, recorded so a later policy change is visible in old leases. */
  leaseDays: number;
}

/**
 * A machine-generated withdrawal of trust. Automation MAY produce these.
 *
 * Carries no free text and no diagnostics: a reason code, the evidence it concerns, and the
 * instant. Anything richer would eventually be rendered.
 */
export interface RevocationEvent {
  kind: 'revocation';
  sourceId: string;
  contentId: string;
  reason: ReasonCode;
  /** ISO instant the revocation takes effect. */
  effectiveFrom: string;
  /** The observation that caused it, for audit. A run id and a digest prefix, nothing more. */
  evidenceRef?: { runId: string; fingerprintPrefix?: string };
  /** What a person must do to lift it. */
  restorationRequirement: 'human-acceptance' | 'automatic-if-evidence-identical';
}

/**
 * A human grant of trust. Automation MAY NOT produce these.
 *
 * The `actor` field is not decoration. `applyEvent` refuses an acceptance whose actor is not
 * `editor`, so an automated producer cannot construct one that the domain will honour.
 */
export interface AcceptanceEvent {
  kind: 'acceptance';
  sourceId: string;
  contentId: string;
  actor: 'editor';
  /** ISO date of the editorial decision. */
  decidedOn: string;
  /** The fingerprint being accepted, when the evidence is content. */
  fingerprint?: string;
  reason: Extract<ReasonCode, 'editor-accepted' | 'editor-restored' | 'editor-withdrew'>;
}

export type PublicationEvent = RevocationEvent | AcceptanceEvent;

/** The safe rendering behaviour for content whose evidence is no longer good. */
export const FALLBACK_BEHAVIOURS = [
  /** Drop the positive assertion, keep the surrounding page. */
  'drop-claim',
  /** Replace it with a neutral, factual note that it is under review. */
  'neutral-notice',
  /** Remove the whole record from listings and from its own page. */
  'suppress-record',
  /** Present it as true of a stated past period. */
  'render-historical',
  /** Keep it, with a bounded caution. Only for low-risk structural content. */
  'bounded-caution',
] as const;
export type FallbackBehaviour = (typeof FALLBACK_BEHAVIOURS)[number];

/** How much a dependant needs from its sources. */
export const DEPENDENCY_MODES = [
  /** Every declared source must be good. Used where claims are conjunctive. */
  'all-required',
  /** Any one good source suffices. Used where sources corroborate each other. */
  'any-sufficient',
] as const;
export type DependencyMode = (typeof DEPENDENCY_MODES)[number];

/**
 * What kind of claim this is, which decides how aggressive the fallback must be.
 *
 * `future-time-sensitive` is the class that does not exist on this platform yet — an opening, a
 * deadline, an intake. It is declared now so that the first one to arrive cannot be published
 * without choosing a fallback, and so the model can carry a vacancy later WITHOUT a Vacancy
 * entity existing today.
 */
export const CONTENT_CLASSES = [
  'structural',
  'procedural',
  'informational',
  'campaign',
  'future-time-sensitive',
] as const;
export type ContentClass = (typeof CONTENT_CLASSES)[number];

/** A declared dependency of published content on evidence. */
export interface PublicationDependency {
  /** Stable identifier for the content unit. Never a route — routes are renamed, claims are not. */
  contentId: string;
  /** The route this content appears on, for impact reporting. */
  route: string;
  sourceIds: readonly string[];
  mode: DependencyMode;
  contentClass: ContentClass;
  fallback: FallbackBehaviour;
  /** What the dependant asserts, in one sentence, so an impact report is readable. */
  claim: string;
}

/** The safe public state of one content unit, with its reason. */
export interface SafeState {
  contentId: string;
  state: PublicationState;
  reason: ReasonCode;
  /** Which source drove the state, when one did. */
  sourceId?: string;
  /** The boundary that applies, when a lease is involved. */
  boundary?: string;
  fallback: FallbackBehaviour;
}
