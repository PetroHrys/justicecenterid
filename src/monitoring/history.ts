import type { Observation } from './types';
import { scopeIdentity } from './surface';

/** What an observation made under no declared scope reports. */
const DEFAULT_SCOPE_IDENTITY = scopeIdentity(undefined);

/**
 * The observation store: what is kept, for how long, and what "comparable" means.
 *
 * ---------------------------------------------------------------------------
 * WHERE HISTORY LIVES, AND WHY
 * ---------------------------------------------------------------------------
 * Four options were considered. The decision and its reasoning are in
 * docs/monitoring/observation-history.md; the short version is that this is a **committed
 * baseline**, not a log, and the distinction carries the whole design.
 *
 * A committed log would grow without bound and would need a scheduled job with write access to
 * the repository, producing a commit of pure timestamp churn every night. CI artifacts alone
 * expire, so after the retention window the system could never establish a change again — the
 * first run after an artifact expires has nothing to compare against and must stay silent.
 *
 * So: one entry per source, holding the last observation an EDITOR ACCEPTED, plus a short ring
 * of the fingerprints it superseded. The scheduled job never writes it. It compares against it,
 * reports, and stops. The baseline advances when a person runs the accept command and commits
 * the diff.
 *
 * That has a property worth stating plainly: a detected change STAYS detected until somebody
 * looks at it. It does not evaporate on the next run, it does not depend on an artifact
 * surviving, and it cannot be cleared by a robot.
 *
 * ---------------------------------------------------------------------------
 * COMPARABILITY IS THE HARD PART, NOT COMPARISON
 * ---------------------------------------------------------------------------
 * Two fingerprints differing is easy. Knowing whether they were *entitled* to be compared is
 * the part that decides whether this system tells the truth. Two observations are comparable
 * only when they are of the same source, produced by the same normalizer version, of the same
 * content type, and both actually observed content. Anything else is `not-comparable`, which is
 * a real answer and is never reported as a change.
 */

/** Bump when the stored shape changes. Migration behaviour is in `readBaseline`. */
export const BASELINE_SCHEMA_VERSION = 1;

/**
 * How many superseded fingerprints are kept per source.
 *
 * Small on purpose. The value of history here is "has this moved recently, and how often",
 * which four prior points answer as well as four hundred. A larger ring would make the
 * committed file grow with time rather than with the corpus, which is the property that turns
 * a baseline back into a log.
 */
export const HISTORY_LIMIT = 4;

/** One superseded state, kept so a reviewer can see churn without storing the page. */
export interface HistoryEntry {
  fingerprint: string;
  observedAt: string;
  /** The normalizer that produced it; a fingerprint is meaningless without one. */
  normalizerVersion: string;
  /** When an editor accepted this as the reference state. */
  acceptedOn: string;
}

/** The accepted reference state for one source. */
export interface BaselineEntry {
  sourceId: string;
  /** The URL as it was when accepted, so a later redirect is visible as a destination change. */
  url: string;
  finalUrl?: string;
  contentType?: string;
  fingerprint?: string;
  normalizerVersion?: string;
  /** The outcome of the observation that was accepted. */
  outcome: Observation['outcome'];
  /**
   * The evidence scope the accepted fingerprint is a digest of (Wave 66).
   *
   * Optional because entries accepted before scopes existed do not carry one, and rewriting
   * them would be a mass rebaseline — the thing this system refuses to do. An absent value is
   * treated as the default scope, which is what those entries were in fact observed under.
   */
  scopeIdentity?: string;
  /**
   * The accepted currency signal (Wave 133): the digest of unapplied effects concerning the cited
   * provision. Provision-model entries only. Compared separately from `fingerprint`.
   */
  currencyDigest?: string;
  observedAt: string;
  acceptedOn: string;
  /** Most recent first, bounded by HISTORY_LIMIT. */
  history: HistoryEntry[];
}

export interface Baseline {
  schema: number;
  /** When the file was last written. A single date, not one per entry, to keep diffs small. */
  updatedOn: string;
  entries: Record<string, BaselineEntry>;
}

export function emptyBaseline(updatedOn: string): Baseline {
  return { schema: BASELINE_SCHEMA_VERSION, updatedOn, entries: {} };
}

/* -------------------------------------------------------------------------- */
/* Comparability                                                              */
/* -------------------------------------------------------------------------- */

export const COMPARABILITY_REASONS = [
  'comparable',
  'no-baseline',
  'baseline-not-content',
  'observation-not-content',
  'normalizer-version-differs',
  'content-type-differs',
  'source-differs',
  /**
   * The two observations are digests of different regions of the document (Wave 66).
   *
   * A scope change is not a content change, and reporting it as one would file a review for
   * every affected source the moment an author corrected a scope. It is the same protection
   * the normalizer version already gives, for the same reason.
   */
  'scope-differs',
] as const;
export type ComparabilityReason = (typeof COMPARABILITY_REASONS)[number];

/**
 * Whether these two observations may be compared at all.
 *
 * Every `false` here is a case where a naive monitor would have reported a change. The
 * normalizer one is the most important: after an upgrade, every fingerprint in the corpus
 * differs from every stored fingerprint, and a system that called that "changed" would file
 * one hundred spurious reviews in a single night and be switched off by the second.
 */
export function comparability(
  baseline: BaselineEntry | undefined,
  observation: Observation,
): ComparabilityReason {
  if (!baseline) return 'no-baseline';
  if (baseline.sourceId !== observation.sourceId) return 'source-differs';
  if (!baseline.fingerprint || baseline.outcome !== 'content-observed') {
    return 'baseline-not-content';
  }
  if (!observation.fingerprint || observation.outcome !== 'content-observed') {
    return 'observation-not-content';
  }
  if (baseline.normalizerVersion !== observation.normalizerVersion) {
    return 'normalizer-version-differs';
  }
  if (baseline.contentType !== observation.contentType) return 'content-type-differs';
  /*
   * Scope identity last, because the cheaper checks above exclude most incomparable pairs. An
   * entry with no recorded scope was observed under the default one, which is exactly what
   * `scopeIdentity(undefined)` returns — so pre-Wave-66 baselines stay comparable with
   * post-Wave-66 observations of unscoped sources, and only a real change of region breaks the
   * comparison.
   */
  const baselineScope = baseline.scopeIdentity ?? DEFAULT_SCOPE_IDENTITY;
  const observationScope = observation.scopeIdentity ?? DEFAULT_SCOPE_IDENTITY;
  if (baselineScope !== observationScope) return 'scope-differs';
  return 'comparable';
}

/* -------------------------------------------------------------------------- */
/* Change classification                                                      */
/* -------------------------------------------------------------------------- */

/**
 * What changed, at the only resolution this system can honestly report.
 *
 * Note what is NOT here: anything semantic. There is no `requirement-changed`, no
 * `deadline-changed`, no `minor` and no `major`. This system compares a digest of normalized
 * text; it has no idea what a sentence means, and a label implying otherwise would be the most
 * damaging thing it could publish. Whether a text difference matters is an editorial question,
 * and the queue exists to put it in front of a person.
 */
export const CHANGE_CLASSES = [
  /** First comparable observation of this source. Never a change. */
  'first-observation',
  /** Same normalized content, same destination. */
  'unchanged',
  /** Same content, but it now answers from a different URL. */
  'destination-changed',
  /** The normalized text differs. What that means is for a person to say. */
  'content-differs',
  /** Content differs AND it moved. */
  'content-and-destination-differ',
  /** The two observations were not entitled to be compared. */
  'not-comparable',
  /**
   * An availability-only source was checked and still resolves.
   *
   * This class exists because its absence was a live defect, found on the first real run of the
   * publication-safety workflow. An availability-only source carries no fingerprint by design —
   * the mode is for documents a fingerprint cannot say anything useful about, either because
   * nothing here can read them or because their bytes change between fetches for reasons that
   * are not editorial. Comparing one to its baseline
   * therefore returned `baseline-not-content`, which classified as `not-comparable`, which the
   * revocation generator treats as `evidence-not-comparable` and revokes on.
   *
   * The result was a weekly false positive on every availability-only source in the corpus:
   * nine sources behaving exactly as designed, revoking the dependants of nine sources, every
   * run, for ever. The direction of the failure was safe — it over-revoked rather than
   * under-revoked — but a monitor that cries wolf on schedule is the failure this system's own
   * runner header warns about, and it would have taught an operator to ignore it.
   *
   * `availability-confirmed` says exactly what was established and nothing more: the document
   * still answers. It says nothing about whether its content changed, because nobody looked.
   */
  'availability-confirmed',
  /**
   * The document answered and the evidence region was not in it (Wave 66).
   *
   * Its own class, because every neighbouring one would be a lie. It is not `unchanged` — that
   * is the failure this whole wave exists to end. It is not `content-differs` — nothing was
   * compared, and a technical extraction failure is not a factual change, so revoking on it
   * would take pages down for a selector. It is not `inconclusive` — the request succeeded,
   * and filing it there puts it in the pile nobody reads.
   *
   * What it does instead is refuse to renew: `mayAutoRenew` requires a resolved scope, so a
   * source whose evidence has vanished stops having its lease extended and degrades on the
   * ordinary expiry path, loudly and in front of an editor, without a robot deciding anything.
   */
  'evidence-scope-missing',
  /**
   * The document answered and could not be read as text: a PDF that is now encrypted, scanned,
   * malformed, over a limit, or not a PDF at all.
   *
   * Treated exactly like `evidence-scope-missing`, and for the same reasons. It is not
   * `unchanged` — nothing was read. It is not `content-differs` — nothing was compared, and a
   * document the parser could not open is not a fact that the citation changed, so it does not
   * revoke. It is not `inconclusive` — the request succeeded and the finding is about the file.
   * It enters the review queue, and it can never renew a lease, so trust decays on the ordinary
   * expiry path in front of an editor.
   */
  'evidence-unreadable',
  /**
   * The evidence is identical and the currency signal moved (Wave 133).
   *
   * The publisher has recorded, applied, withdrawn or re-dated an effect on the cited provision
   * that is not yet in its text. The text the citation supports has not changed, so this does not
   * revoke — revoking would take a page down for an amendment that is not law yet. It is not
   * `unchanged` either, because a person maintaining the claim needs to know an amendment is on
   * its way. It enters the review queue, and a lease cannot renew on it by itself.
   */
  'currency-changed',
  /** The observation established nothing about the document. */
  'inconclusive',
] as const;
export type ChangeClass = (typeof CHANGE_CLASSES)[number];

export interface ChangeAssessment {
  sourceId: string;
  class: ChangeClass;
  /** Why, in terms a reviewer can act on. */
  reason: string;
  comparability: ComparabilityReason;
  /** Only ever set for the two `differ` classes. */
  previousFingerprint?: string;
  currentFingerprint?: string;
  /** Bounded, and only when both sides carried signals. */
  delta?: { textLength: number; headingCount: number; linkCount: number };
  /** Set when the destination moved. */
  previousUrl?: string;
  currentUrl?: string;
}

const CONCLUSIVE = new Set(['content-observed', 'availability-observed']);

/** Where an observation actually landed. */
function destinationOf(observation: Observation): string {
  return observation.finalUrl ?? observation.requestedUrl;
}

function destinationOfBaseline(baseline: BaselineEntry): string {
  return baseline.finalUrl ?? baseline.url;
}

/**
 * Compare one observation against the accepted baseline. Pure, and total: every input produces
 * a class, and the ones that mean "I cannot say" are first-class answers rather than an absence.
 */
export function classifyChange(
  baseline: BaselineEntry | undefined,
  observation: Observation,
): ChangeAssessment {
  const reason = comparability(baseline, observation);
  const base: Pick<ChangeAssessment, 'sourceId' | 'comparability'> = {
    sourceId: observation.sourceId,
    comparability: reason,
  };

  /*
   * Before the inconclusive branch, because this outcome is NOT inconclusive: the request
   * succeeded and the finding is about the document. Putting it after would file a vanished
   * evidence region as a fact about our own access.
   */
  if (observation.outcome === 'evidence-scope-missing') {
    return {
      ...base,
      class: 'evidence-scope-missing',
      reason:
        'the document answered, but the region that supports the citation was not found in it; nothing is claimed about whether the fact changed, and no lease may be renewed on this',
    };
  }

  if (observation.outcome === 'extraction-failed') {
    return {
      ...base,
      class: 'evidence-unreadable',
      reason:
        'the document answered, but it could not be read as text; nothing is claimed about whether the fact changed, and no lease may be renewed on this',
    };
  }

  if (!CONCLUSIVE.has(observation.outcome)) {
    return {
      ...base,
      class: 'inconclusive',
      reason: `the observation was ${observation.outcome}, which says nothing about the document`,
    };
  }

  if (reason === 'no-baseline') {
    return {
      ...base,
      class: 'first-observation',
      reason: 'no accepted baseline exists, so there is nothing to compare against',
    };
  }

  if (
    reason !== 'comparable' &&
    observation.outcome === 'availability-observed' &&
    baseline?.outcome === 'availability-observed'
  ) {
    /*
     * An availability-only source that still answers. NOT a failed comparison: there was never
     * a content comparison to fail, and saying otherwise revokes on evidence of nothing. A
     * destination change is still reported, because a source that started answering from
     * somewhere else is a fact about the source that this mode CAN establish.
     */
    const moved = baseline && destinationOfBaseline(baseline) !== destinationOf(observation);
    if (!moved) {
      return {
        ...base,
        class: 'availability-confirmed',
        reason:
          'the document still answers at its cited destination; this source is checked for availability only, so nothing is claimed about its content',
      };
    }
  }

  if (reason !== 'comparable') {
    /*
     * A destination change is still worth reporting even when the content is not comparable —
     * a source that started redirecting elsewhere is a fact about the source, and it is exactly
     * the case a normalizer upgrade would otherwise have hidden.
     */
    const moved = baseline && destinationOfBaseline(baseline) !== destinationOf(observation);
    return {
      ...base,
      class: 'not-comparable',
      reason:
        reason === 'normalizer-version-differs'
          ? 'the normalizer changed, so old and new fingerprints are not comparable — re-accept the baseline'
          : `not comparable: ${reason}`,
      ...(moved
        ? {
            previousUrl: destinationOfBaseline(baseline),
            currentUrl: destinationOf(observation),
          }
        : {}),
    };
  }

  const accepted = baseline!;
  const moved = destinationOfBaseline(accepted) !== destinationOf(observation);
  const differs = accepted.fingerprint !== observation.fingerprint;

  if (!differs && !moved) {
    /*
     * Only when both sides carry a signal. An entry accepted before the provision model has none,
     * and comparing a signal with an absence would invent a change.
     */
    if (
      accepted.currencyDigest !== undefined &&
      observation.currencyDigest !== undefined &&
      accepted.currencyDigest !== observation.currencyDigest
    ) {
      return {
        ...base,
        class: 'currency-changed',
        reason:
          'the provision is unchanged, but the effects recorded against it and not yet applied have changed; read what is pending before the claim is renewed',
      };
    }
    return { ...base, class: 'unchanged', reason: 'the normalized content is identical' };
  }

  const movement = moved
    ? { previousUrl: destinationOfBaseline(accepted), currentUrl: destinationOf(observation) }
    : {};

  if (!differs) {
    return {
      ...base,
      class: 'destination-changed',
      reason: 'the content is identical but it now answers from a different URL',
      ...movement,
    };
  }

  return {
    ...base,
    class: moved ? 'content-and-destination-differ' : 'content-differs',
    reason: moved
      ? 'the normalized text differs and the destination moved'
      : 'the normalized text differs',
    previousFingerprint: accepted.fingerprint,
    currentFingerprint: observation.fingerprint,
    ...movement,
  };
}

/** Whether a class is something a person has to look at. */
export function needsReview(change: ChangeClass): boolean {
  return (
    change === 'content-differs' ||
    change === 'content-and-destination-differ' ||
    change === 'destination-changed' ||
    /*
     * Wave 66. A region that could not be found does not revoke — a technical extraction
     * failure is not a factual change — so the review queue is the ONLY place it surfaces. Leave
     * it out and a vanished evidence region becomes exactly the silent state this wave exists
     * to abolish, just with a different name on it.
     */
    change === 'evidence-scope-missing' ||
    /* The same reasoning, for a document that can no longer be read at all. */
    change === 'evidence-unreadable' ||
    /* Wave 133. Non-revoking by design, so the queue is the only place an amendment in waiting shows. */
    change === 'currency-changed'
  );
}

/* -------------------------------------------------------------------------- */
/* Accepting a new reference state                                            */
/* -------------------------------------------------------------------------- */

/**
 * Fold an observation into the baseline as the new accepted state.
 *
 * Pure: it returns a new baseline rather than mutating one, which is what lets the atomic-write
 * layer be a thin shell around it and lets every retention rule be asserted without a disk.
 *
 * An inconclusive observation is NEVER accepted. A 403 must not be allowed to overwrite a good
 * fingerprint with nothing — that would erase the evidence needed to detect the next real
 * change, and it would do so silently, which is the worst combination available.
 */
export function acceptObservation(
  baseline: Baseline,
  observation: Observation,
  acceptedOn: string,
): Baseline {
  if (!CONCLUSIVE.has(observation.outcome)) return baseline;

  const previous = baseline.entries[observation.sourceId];

  /*
   * ACCEPTING AN UNCHANGED SOURCE IS A NO-OP, and this is what keeps the baseline reviewable.
   *
   * Without it, every accept rewrites `observedAt` and `acceptedOn` on all hundred-odd entries,
   * so the diff of a run in which exactly one page changed is a hundred changed entries with
   * the real one buried inside. A changed line in this file now always means a changed state.
   *
   * The consequence, stated so nobody has to infer it: the baseline records the state that was
   * accepted and when it was first observed. It does NOT record when we last looked — that
   * belongs to the run report, which is an artifact, not to a reviewed artefact.
   */
  if (
    previous &&
    previous.fingerprint === observation.fingerprint &&
    previous.outcome === observation.outcome &&
    previous.contentType === observation.contentType &&
    previous.normalizerVersion === observation.normalizerVersion &&
    previous.finalUrl === observation.finalUrl &&
    previous.url === observation.requestedUrl &&
    previous.currencyDigest === observation.currencyDigest &&
    (previous.scopeIdentity ?? DEFAULT_SCOPE_IDENTITY) ===
      (observation.scopeIdentity ?? DEFAULT_SCOPE_IDENTITY)
  ) {
    return baseline;
  }
  const history: HistoryEntry[] = [];

  if (previous?.fingerprint && previous.normalizerVersion) {
    /* Only record the superseded state when it actually differs; re-accepting an unchanged
       source must not fill the ring with identical entries. */
    if (previous.fingerprint !== observation.fingerprint) {
      history.push({
        fingerprint: previous.fingerprint,
        observedAt: previous.observedAt,
        normalizerVersion: previous.normalizerVersion,
        acceptedOn: previous.acceptedOn,
      });
    }
  }
  for (const entry of previous?.history ?? []) {
    if (history.length >= HISTORY_LIMIT) break;
    history.push(entry);
  }

  const entry: BaselineEntry = {
    sourceId: observation.sourceId,
    url: observation.requestedUrl,
    outcome: observation.outcome,
    observedAt: observation.observedAt,
    acceptedOn,
    history: history.slice(0, HISTORY_LIMIT),
  };
  if (observation.finalUrl) entry.finalUrl = observation.finalUrl;
  if (observation.contentType) entry.contentType = observation.contentType;
  if (observation.fingerprint) entry.fingerprint = observation.fingerprint;
  if (observation.normalizerVersion) entry.normalizerVersion = observation.normalizerVersion;
  if (observation.currencyDigest) entry.currencyDigest = observation.currencyDigest;
  /*
   * Only when it is not the default. Writing "document/1/" onto all 142 pre-Wave-66 entries
   * would be a mass rebaseline dressed up as a field addition, and an absent value already
   * means the default everywhere it is read.
   */
  if (observation.scopeIdentity && observation.scopeIdentity !== DEFAULT_SCOPE_IDENTITY) {
    entry.scopeIdentity = observation.scopeIdentity;
  }

  return {
    schema: BASELINE_SCHEMA_VERSION,
    updatedOn: acceptedOn,
    entries: { ...baseline.entries, [observation.sourceId]: entry },
  };
}

/* -------------------------------------------------------------------------- */
/* Validation                                                                  */
/* -------------------------------------------------------------------------- */

export type BaselineProblem = { path: string; problem: string };

/**
 * Whether a parsed object really is a baseline.
 *
 * Corrupt state must fail LOUDLY and must never be silently replaced with an empty one: an
 * empty baseline looks exactly like a first run, so every source would report
 * `first-observation`, every change in flight would be forgotten, and the report would say
 * "nothing to see" with total confidence.
 */
export function validateBaseline(value: unknown): BaselineProblem[] {
  const problems: BaselineProblem[] = [];
  if (typeof value !== 'object' || value === null) {
    return [{ path: '.', problem: 'not an object' }];
  }
  const baseline = value as Partial<Baseline>;
  if (baseline.schema !== BASELINE_SCHEMA_VERSION) {
    problems.push({
      path: '.schema',
      problem: `expected schema ${BASELINE_SCHEMA_VERSION}, found ${String(baseline.schema)}`,
    });
  }
  if (
    typeof baseline.updatedOn !== 'string' ||
    !/^\d{4}-\d{2}-\d{2}/.test(baseline.updatedOn)
  ) {
    problems.push({ path: '.updatedOn', problem: 'missing or not an ISO date' });
  }
  if (typeof baseline.entries !== 'object' || baseline.entries === null) {
    problems.push({ path: '.entries', problem: 'missing' });
    return problems;
  }
  for (const [key, entry] of Object.entries(baseline.entries)) {
    const at = `.entries["${key}"]`;
    if (typeof entry !== 'object' || entry === null) {
      problems.push({ path: at, problem: 'not an object' });
      continue;
    }
    const e = entry as Partial<BaselineEntry>;
    if (e.sourceId !== key)
      problems.push({ path: at, problem: 'sourceId does not match its key' });
    if (typeof e.url !== 'string') problems.push({ path: `${at}.url`, problem: 'missing' });
    if (typeof e.observedAt !== 'string') {
      problems.push({ path: `${at}.observedAt`, problem: 'missing' });
    }
    if (typeof e.acceptedOn !== 'string') {
      problems.push({ path: `${at}.acceptedOn`, problem: 'missing' });
    }
    if (e.fingerprint !== undefined && !/^[0-9a-f]{64}$/.test(e.fingerprint)) {
      problems.push({ path: `${at}.fingerprint`, problem: 'not a sha256 digest' });
    }
    if (e.fingerprint !== undefined && typeof e.normalizerVersion !== 'string') {
      problems.push({
        path: `${at}.normalizerVersion`,
        problem: 'a fingerprint without a normalizer version cannot be compared',
      });
    }
    if (e.currencyDigest !== undefined && !/^[0-9a-f]{64}$/.test(e.currencyDigest)) {
      problems.push({ path: `${at}.currencyDigest`, problem: 'not a sha256 digest' });
    }
    if (e.currencyDigest !== undefined && e.fingerprint === undefined) {
      problems.push({
        path: `${at}.currencyDigest`,
        problem: 'a currency signal without the evidence it qualifies',
      });
    }
    if (!Array.isArray(e.history)) {
      problems.push({ path: `${at}.history`, problem: 'missing' });
    } else if (e.history.length > HISTORY_LIMIT) {
      problems.push({
        path: `${at}.history`,
        problem: `${e.history.length} entries exceeds the retention limit of ${HISTORY_LIMIT}`,
      });
    }
  }
  return problems;
}

/** Entries no longer backed by a source, which is how a baseline stops growing forever. */
export function orphanedEntries(baseline: Baseline, knownSourceIds: Set<string>): string[] {
  return Object.keys(baseline.entries)
    .filter((id) => !knownSourceIds.has(id))
    .sort();
}
