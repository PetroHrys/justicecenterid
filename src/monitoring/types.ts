import type { EvidenceScope, ObservationTarget } from './surface';

/**
 * The monitoring vocabulary.
 *
 * ---------------------------------------------------------------------------
 * THE SPLIT THAT SHAPES EVERYTHING ELSE
 * ---------------------------------------------------------------------------
 * An OBSERVATION is what one request learned. A CHANGE is what two comparable observations
 * establish. They are different kinds of statement and they live in different vocabularies,
 * because one of the easiest ways to build a lying monitor is to let a single fetch report
 * "changed".
 *
 * So `content-changed` is deliberately NOT an observation outcome. A single request cannot
 * establish it, and a label no code can establish is a label that will eventually be applied by
 * someone's judgement rather than by evidence. Change classification lives in `compare.ts`,
 * takes two observations, and refuses to answer when they are not comparable.
 *
 * ---------------------------------------------------------------------------
 * SEVERITY IS NOT THE SAME AS BADNESS
 * ---------------------------------------------------------------------------
 * The single most important distinction here is between an outcome that tells us something
 * about the SOURCE and one that tells us something about our own ACCESS. A 403 from
 * legifrance.gouv.fr — which this repository has documented since the France pilot — means the
 * publisher declines automated requests. It does not mean the statute has gone. Treating it as
 * a dead source would delete good evidence, and treating it as healthy would invent evidence.
 * It is `inconclusive`, which is its own severity, and inconclusive states never change a
 * source's recorded health.
 */

/** What one bounded request learned. Mutually exclusive terminal states. */
export const OBSERVATION_OUTCOMES = [
  /** A comparable document was retrieved and fingerprinted. */
  'content-observed',
  /** The endpoint answered acceptably, but policy forbids fingerprinting it. */
  'availability-observed',
  /** 404 or 410 — the document is not at this URL any more. */
  'not-found',
  /** DNS failure, connection error, or a 5xx. The source may be fine tomorrow. */
  'unreachable',
  /** 401, 403 or 451, or a recognised bot challenge. Says nothing about the document. */
  'access-blocked',
  /** 429. Our own request rate, not the publisher's content. */
  'rate-limited',
  /** The deadline passed. Says nothing about the document. */
  'timeout',
  /** The response arrived but is not a content type this policy can compare. */
  'unsupported-content',
  /** Undecodable body, or the byte ceiling was hit before the body ended. */
  'malformed-response',
  /** The URL, or a redirect target, failed the safety policy. Never fetched. */
  'rejected-unsafe-url',
  /** Policy excludes this source from automated observation. Not an error. */
  'not-eligible',
  /**
   * The document arrived, and the region that supports the citation was not in it (Wave 66).
   *
   * A statement about the DOCUMENT, not about our access: the response was fine. It is not
   * `content-observed`, because there is no evidence to fingerprint, and it must never be
   * allowed to become `unchanged` — five sources on politiet.no spent their whole lives
   * reporting exactly that, over a fingerprint of the empty string.
   */
  'evidence-scope-missing',
  /**
   * The document arrived and could not be turned into text: a PDF that is now encrypted, scanned
   * with no text layer, malformed, over a parsing limit, or served as something that is not a PDF.
   *
   * A statement about the DOCUMENT, and `attention` for that reason. It carries no fingerprint, so
   * it can never be compared, never read as `unchanged`, and never renew a lease. See
   * src/monitoring/pdf.ts and docs/research/wave-130-pdf-extraction-decision.md.
   */
  'extraction-failed',
  /**
   * Our extractor could not finish: the child process missed its deadline and was killed, crashed,
   * or this Node has no permission model to run it under. A statement about OUR TOOLING, so
   * `inconclusive` — and, like every inconclusive outcome, it never changes recorded health and
   * never renews anything.
   */
  'extractor-error',
] as const;
export type ObservationOutcome = (typeof OBSERVATION_OUTCOMES)[number];

/**
 * What an outcome licenses us to say.
 *
 *   - `ok`           — we learned something about the document.
 *   - `attention`    — we learned something about the document and it is bad.
 *   - `inconclusive` — we learned something about our access and nothing about the document.
 *
 * Nothing in this system may downgrade a source's health on an `inconclusive` outcome. That
 * rule is what stops a week of rate limiting from marking a working statute unreachable.
 */
export const OUTCOME_SEVERITY: Record<ObservationOutcome, 'ok' | 'attention' | 'inconclusive'> =
  {
    'content-observed': 'ok',
    'availability-observed': 'ok',
    'not-found': 'attention',
    unreachable: 'attention',
    'access-blocked': 'inconclusive',
    'rate-limited': 'inconclusive',
    timeout: 'inconclusive',
    'unsupported-content': 'inconclusive',
    'malformed-response': 'inconclusive',
    'rejected-unsafe-url': 'attention',
    'not-eligible': 'inconclusive',
    /*
     * `attention`, not `inconclusive`. The request succeeded; what is missing is the evidence.
     * Filing that as a fact about our own access would let a vanished region sit in the
     * inconclusive pile, which is the pile nobody acts on.
     */
    'evidence-scope-missing': 'attention',
    'extraction-failed': 'attention',
    'extractor-error': 'inconclusive',
  };

/**
 * How a source may be observed.
 *
 *   - `content`      — fetch, normalize, fingerprint. The only mode that can support a change
 *                      claim.
 *   - `availability` — confirm the endpoint answers, and stop. For documents a fingerprint
 *                      cannot say anything useful about. Two kinds qualify: a document nothing
 *                      here can read, so no text could be normalized and no anchor declared —
 *                      every PDF in the corpus — and a document whose bytes change between
 *                      fetches for reasons that are not editorial, where a fingerprint would
 *                      manufacture a change every run. Both were measured in Wave 124.
 *   - `manual-only`  — never fetched. For publishers who decline automated requests. This is
 *                      the field that records a limitation instead of working around one.
 */
export const MONITORING_MODES = ['content', 'availability', 'manual-only'] as const;
export type MonitoringMode = (typeof MONITORING_MODES)[number];

/** Why a source is `manual-only`, in words an editor can act on. */
export interface AccessLimitation {
  /** Host or host suffix the limitation applies to. */
  host: string;
  /** What happens when an automated request is made. */
  behaviour: string;
  /** What a person should do instead. */
  editorialAction: string;
}

export interface MonitoringPolicy {
  sourceId: string;
  eligible: boolean;
  mode: MonitoringMode;
  /** Present when the source is not observed automatically, or is observed in a limited way. */
  limitation?: string;
  /** Content types this source may be compared as. Empty when mode is not `content`. */
  expectedContentTypes: readonly string[];
  timeoutMs: number;
  maxBytes: number;
  maxRedirects: number;
  /** Carried through from the source record so the report can be read without a join. */
  volatility?: string;
  campaignAnchor?: string;
  /** The declared evidence region, carried so the pure layer never reaches for the registry. */
  evidenceScope?: EvidenceScope;
  /** Where to fetch, and how that relates to the citation destination. */
  target?: ObservationTarget;
}

/**
 * One request's result, normalized. This is the record that is stored.
 *
 * Deliberately absent: the response body. A monitoring system that keeps copies of other
 * people's pages has quietly become an archive, with the copyright exposure and the repository
 * growth that implies, and it does not need to: a hash answers "did it change", and the bounded
 * signals answer "roughly how".
 */
export interface Observation {
  sourceId: string;
  /** The URL the policy asked for. */
  requestedUrl: string;
  /** Where the request actually ended. Equal to `requestedUrl` when there was no redirect. */
  finalUrl?: string;
  /** UTC instant, supplied by the caller. Nothing in the pure layer reads a clock. */
  observedAt: string;
  outcome: ObservationOutcome;
  /** HTTP status, when one was received. Absent for transport failures. */
  status?: number;
  /** Lower-cased media type without parameters. */
  contentType?: string;
  /** sha256 over the normalized evidence. Only present for `content-observed`. */
  fingerprint?: string;
  /** The normalizer that produced the fingerprint. Two observations are comparable only when these match. */
  normalizerVersion?: string;
  /** Bounded, non-public signals that let an editor see roughly what moved. */
  signals?: ObservationSignals;
  /** A short machine code explaining a non-ok outcome. Never a stack trace, never a body. */
  diagnostic?: string;
  /** How many redirect hops were followed. */
  redirects?: number;
  /**
   * The scope this observation was made under (Wave 66).
   *
   * Part of comparability, not decoration: a fingerprint is a digest OF a region, and two
   * digests of different regions are not entitled to be compared.
   */
  scopeIdentity?: string;
  /** What happened when the region was resolved. Absent when the document was never fetched. */
  scopeOutcome?: string;
  /** Where monitoring actually looked, when that is not the citation destination. */
  observationUrl?: string;
  /**
   * The currency signal (Wave 133): a digest of the unapplied effects that concern the cited
   * provision. Compared on its own and never part of `fingerprint`, so an amendment on its way is
   * reported without being mistaken for a change in the evidence. Provision model only.
   */
  currencyDigest?: string;
  /** How many effects the currency signal covers. */
  currencyEffects?: number;
  /** Effects in the document that concern other provisions: counted, reported, not compared. */
  otherEffects?: number;
}

/**
 * Bounded structural signals.
 *
 * These exist so a change report can say "the page got 4,000 characters longer and gained two
 * headings" rather than only "the hash differs". Every field is a number or a short bounded
 * string; none of them reconstructs the document.
 */
export interface ObservationSignals {
  /** Characters of normalized text. */
  textLength: number;
  /** Count of h1-h6 elements. */
  headingCount: number;
  /** Count of anchor elements. */
  linkCount: number;
  /** The document title, truncated. A citation already stores a title; this is the same class of fact. */
  title?: string;
  /** Pages in a PDF. Never present for HTML. PDF metadata titles are deliberately NOT recorded. */
  pageCount?: number;
}

export const MONITORING_EXIT = {
  /** The run completed. Source-level problems are data, not failures. */
  ok: 0,
  /** The run completed and the caller asked to fail on findings. */
  findings: 1,
  /** Bad arguments. */
  usage: 2,
  /** Stored state is unreadable or fails its schema. A structural failure, and loud. */
  corruptState: 3,
  /** Something the runner itself got wrong. */
  internal: 4,
} as const;
