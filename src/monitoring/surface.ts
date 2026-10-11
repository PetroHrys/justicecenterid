import type { SourceRecord } from '../content/types';
import { assessUrl } from './url-safety';

/**
 * What the monitor is actually looking at, and why that supports a citation.
 *
 * ---------------------------------------------------------------------------
 * THE ASSUMPTION THIS FILE EXISTS TO BREAK
 * ---------------------------------------------------------------------------
 * Until now the system assumed one thing was four things:
 *
 *     source URL = citation destination = fetched document = evidence region
 *
 * Two live defects proved the assumption false, and they failed in opposite directions.
 *
 * FALSE POSITIVE. `at-bmi` cites the Austrian interior ministry's portal for the structure of
 * Austrian policing. Its `<main>` element holds only a rotating news feed, a social-media block
 * and an events list; the ministry's structure is in the site's dropdown navigation, outside
 * `<main>` entirely. The monitor therefore fingerprinted the news, reported a difference on
 * almost every run, and each difference cost an editor an inspection that could only ever reach
 * the same answer.
 *
 * FALSE NEGATIVE, which is much worse. Five sources on politiet.no are React applications that
 * stream their content: the server sends a `<main>` containing `<template>` placeholders and
 * nothing else. Normalizing that yields the EMPTY STRING, and the empty string has a stable
 * hash. All five carried the same accepted fingerprint — d33522d1…, which is sha256 of the
 * normalizer version and an empty document — and all five would have reported `unchanged` for
 * ever, including on the day the Norwegian police deleted every page.
 *
 * The first defect is visible and annoying. The second is invisible and is the one that makes
 * a monitor a lie. Both come from the same missing distinction, so both are fixed here.
 *
 * ---------------------------------------------------------------------------
 * FOUR CONCEPTS, NOT ONE
 * ---------------------------------------------------------------------------
 *   CITATION DESTINATION  `source.url`. What the reader is sent to, and what a person read when
 *                         they wrote `verifiedOn`. This file never changes it and nothing may
 *                         silently replace it.
 *
 *   OBSERVATION TARGET    What monitoring fetches. Equal to the citation destination unless the
 *                         source explicitly declares otherwise and says why.
 *
 *   EVIDENCE SCOPE        The bounded region of the observation target whose text supports the
 *                         cited use. Declarative data — a mode and a version, never code.
 *
 *   EVIDENCE ANCHORS      Strings that must be present in the extracted region. They are not a
 *                         semantic checker; they are the smallest possible proof that the
 *                         region found is the region meant. An anchor would have caught at-bmi
 *                         on the first run.
 *
 * ---------------------------------------------------------------------------
 * WHY THE MODE VOCABULARY IS TWO WORDS LONG
 * ---------------------------------------------------------------------------
 * A scope model can grow a mode for every shape of page a publisher invents: heading-bounded
 * sections, elements by id, CSS selectors, anchored text ranges. Each one adds an ambiguity
 * question ("what if it matches twice?"), a boundary question ("where does it end?"), and — for
 * anything selector-shaped — a parser, with the supply-chain and denial-of-service surface a
 * parser brings.
 *
 * So the vocabulary is derived from cases the corpus actually has, and the corpus has two:
 *
 *   `document`  the existing rule — `<main>` when the publisher marks one, `<body>` otherwise.
 *               133 sources, unchanged behaviour, and the default for anything undeclared.
 *
 *   `body`      ignore `<main>` and read the body. Justified by exactly one shape, which five
 *               sources have: a publisher who marks a `<main>` and then puts nothing in it.
 *               Choosing this mode is a statement that the region deliberately INCLUDES
 *               navigation and chrome, so a source using it must say why.
 *
 * Modes considered and NOT built, each because no source in this corpus needs one:
 * heading-bounded sections, element-by-id, CSS selectors, anchored text ranges. The record of
 * that decision is docs/monitoring/evidence-surfaces.md. If a later wave meets a page that
 * genuinely needs one, the mode list is the place to add it and the ambiguity rules are the
 * price of admission.
 */

/* -------------------------------------------------------------------------- */
/* Scope modes                                                                 */
/* -------------------------------------------------------------------------- */

/*
 * `provision` (Wave 133) is not an HTML region. It reads one cited provision out of its
 * publisher's structured XML — see src/monitoring/clml.ts and
 * docs/research/wave-133-legislation-evidence-model.md. The HTML normalizer refuses it.
 */
/*
 * `statute-fragments` (Wave 159) is not an HTML region either. It reads the cited provisions of
 * one fixed edition of a Czech statute out of e-Sbírka's own document service, which serves the
 * text as JSON fragments — see src/monitoring/esbirka.ts and
 * docs/research/wave-159-official-czech-statute-reader.md. It is a reader for those documents and
 * not a JSON mode: nothing else is read through it, and the HTML normalizer refuses it.
 */
export const SCOPE_MODES = ['document', 'body', 'provision', 'statute-fragments'] as const;
export type ScopeMode = (typeof SCOPE_MODES)[number];

/** The mode assumed by every source that declares no scope. */
export const DEFAULT_SCOPE_MODE: ScopeMode = 'document';

/**
 * A declared evidence scope. Data, and nothing but data.
 *
 * There is no selector, no pattern, no expression and no callback, because a content file that
 * can express behaviour is a content file that can be made to execute. `mode` is one of two
 * literals; `anchors` are plain strings compared with `String.prototype.includes`. Nothing here
 * is compiled, evaluated, or passed to a regular-expression constructor.
 */
/**
 * Why a source uses a scope region other than the default one.
 *
 * ---------------------------------------------------------------------------
 * WHY THIS IS A FIELD AND NOT A SENTENCE IN THE SOURCE NOTE
 * ---------------------------------------------------------------------------
 * `body` includes navigation and chrome by construction, so choosing it has to be argued for — and
 * the observation-surface audit used to prove that argument existed by requiring the source NOTE to
 * contain the literal string `<main>`. That worked, and it put a DOM selector on thirteen public
 * pages, because source notes render to readers.
 *
 * Two individually reasonable rules were jointly wrong: one demanded implementation vocabulary, the
 * other forbade it on the surface where the first put it. The rationale therefore moves off the
 * reader-facing note into a field that is never rendered.
 *
 * ---------------------------------------------------------------------------
 * WHY NOT INSIDE EvidenceScope
 * ---------------------------------------------------------------------------
 * `scopeIdentity` is `mode/version/anchors`. Prose added to the scope would either be folded into
 * that identity — making two otherwise identical promises about a page incomparable because their
 * explanations differ — or silently excluded from it, which is a field inside a structure that the
 * structure's own identity ignores. Both are worse than a sibling field.
 *
 * ---------------------------------------------------------------------------
 * WHY A KIND AND NOT ONLY PROSE
 * ---------------------------------------------------------------------------
 * The kinds are the patterns actually found in the corpus, and naming them makes the distinction
 * machine-checkable rather than a matter of how carefully someone wrote a sentence. A new pattern
 * gets a new kind, which is a decision somebody has to make on purpose.
 */
export const EVIDENCE_SCOPE_REASON_KINDS = [
  /** The default region exists but is empty: the page assembles its content elsewhere. */
  'empty-default-region',
  /** The default region has content, but the cited claim is rendered outside it. */
  'evidence-outside-default-region',
  /**
   * The publisher serves the cited provision as structured data on its own linked route, and the
   * provision — its words, extent and in-force status — is the evidence, read by the provision
   * model (Waves 133–134). Not an HTML region at all, which is why it needs a kind of its own.
   */
  'structured-provision',
  /**
   * The cited provisions of one fixed edition of a Czech statute, read from the official Collection
   * of Laws' own document service, with the act's version chain beside them as currency (Waves
   * 159–160). The cited page is assembled in the browser and carries none of the statute's words.
   */
  'official-statute-fragments',
] as const;

export type EvidenceScopeReasonKind = (typeof EVIDENCE_SCOPE_REASON_KINDS)[number];

/**
 * MONITORING METADATA. Never rendered, never serialized into structured data, never sent to a
 * client. It explains a monitoring decision to whoever maintains monitoring.
 *
 * `detail` is prose for a person. It is NOT configuration: it is never parsed, never used as a
 * selector, and a guard refuses anything shaped like executable configuration so that this field
 * cannot quietly become one.
 */
export interface EvidenceScopeReason {
  kind: EvidenceScopeReasonKind;
  detail: string;
}

export interface EvidenceScope {
  mode: ScopeMode;
  /**
   * Bumped by the author when the MEANING of the scope changes.
   *
   * Folded into comparability, so a bump makes old and new observations incomparable rather
   * than different — the same protection the normalizer version already gives. Without it, a
   * scope change would arrive as a content change on every affected source at once, which is
   * the loudest possible false alarm and the exact failure the normalizer version was added to
   * prevent.
   */
  version: number;
  /**
   * Strings that must appear in the extracted region for it to count as found.
   *
   * MATCHED AGAINST THE NORMALIZED TEXT, never the markup. That is a security property rather
   * than a convenience: normalization has already removed scripts, styles, `<noscript>`, inline
   * SVG, templates, comments and every attribute, so an anchor cannot match inside a script
   * body, a stylesheet, a meta tag or any attribute value. A publisher cannot satisfy an anchor
   * with markup a reader never sees.
   *
   * MATCHING IS CASE-SENSITIVE, on Unicode NFC. Case-insensitive matching is locale-dependent —
   * Turkish dotless i is the standard example — and this corpus is multilingual, so a
   * deterministic exact comparison is worth more than a convenience that behaves differently
   * depending on where it runs. Authors write anchors as the publisher writes them.
   */
  anchors?: readonly string[];
  /**
   * The territorial extent the record's claim relies on, as the publisher's structured data
   * states it — "E+W", "N.I.", "E+W+S+N.I." (`provision` mode only, Wave 134).
   *
   * The extent is already in a provision's fingerprint, so a change would be noticed without
   * this. What this adds is the record's own statement of which extent it relies on, checked: a
   * provision now read with a different extent is a scope that was not found, and a person is
   * asked to look, exactly as an extent anchor on the HTML page did before the provision model.
   * Data, compared for equality; never a pattern.
   */
  extent?: string;
  /**
   * The provisions of a fixed statute edition the record relies on, as path segments of the
   * publisher's ELI identifiers — `par_88`, `par_10` (`statute-fragments` mode only, Wave 159).
   *
   * Matched as WHOLE SEGMENTS, so `par_88` never selects `par_88a`. Their order is the order the
   * record declares, and the fragments under each are kept in the order the publisher serves
   * them. Data, compared for equality; never a pattern.
   */
  provisions?: readonly string[];
}

/* -------------------------------------------------------------------------- */
/* Scope outcomes                                                              */
/* -------------------------------------------------------------------------- */

/**
 * What happened when the scope was resolved against a document.
 *
 * Four values, each of which the corpus can actually produce:
 *
 *   `scope-found`       the region was located and carries text, and every declared anchor is
 *                       present.
 *   `scope-missing`     the region resolved to nothing. politiet.no's streamed `<main>` is the
 *                       worked example, and this is the value that replaces a fingerprint of
 *                       the empty string.
 *   `anchor-missing`    the region has text, but something the author declared must be in it is
 *                       not. The region found is not the region meant.
 *   `unsupported-scope` the declared mode is not one this build knows. Data can be newer than
 *                       code; guessing would be worse than stopping.
 *
 * Deliberately absent: `scope-ambiguous`. Neither supported mode can match twice — a document
 * has one `<main>` region and one `<body>` — so a value for it would be unreachable, and an
 * unreachable value is a value nobody maintains. Anchor duplication IS possible and is reported
 * in diagnostics rather than as an outcome, because an anchor asks whether the evidence is
 * present, and present twice is present.
 */
export const SCOPE_OUTCOMES = [
  'scope-found',
  'scope-missing',
  'anchor-missing',
  'unsupported-scope',
] as const;
export type ScopeOutcome = (typeof SCOPE_OUTCOMES)[number];

/** Whether an outcome means the evidence region was actually obtained. */
export function scopeResolved(outcome: ScopeOutcome): boolean {
  return outcome === 'scope-found';
}

/* -------------------------------------------------------------------------- */
/* Scope identity                                                              */
/* -------------------------------------------------------------------------- */

/**
 * A stable string naming the scope an observation was made under.
 *
 * Folded into comparability. Two observations of the same source under different scopes are
 * NOT COMPARABLE, because their fingerprints are digests of different regions: comparing them
 * would report a content change every time an author corrected a scope, which is the false
 * alarm that gets a monitor switched off.
 *
 * The anchor list is part of the identity. Changing which anchors must be present changes what
 * `scope-found` means, and therefore what the fingerprint is a fingerprint OF.
 */
export function scopeIdentity(scope: EvidenceScope | undefined): string {
  const resolved = scope ?? { mode: DEFAULT_SCOPE_MODE, version: 1 };
  /*
   * Joined with an explicit separator, and written as an escape rather than as the character
   * itself so that it is visible to whoever reads this next. Concatenating anchors directly
   * would make ['ab', 'c'] and ['a', 'bc'] the same identity, which is a collision between two
   * genuinely different promises about a page. U+001F is the ASCII unit separator and cannot
   * occur in an anchor: the audit rejects anchors that are blank or over-long, and normalized
   * page text never contains control characters.
   */
  const anchors = [...(resolved.anchors ?? [])].sort().join('\u001F');
  /* Appended only when declared, so every identity written before Wave 134 is unchanged. */
  const extent = resolved.extent === undefined ? '' : `/extent=${resolved.extent}`;
  /* Likewise appended only when declared (Wave 159), and in declared order: it is an identity. */
  const provisions =
    resolved.provisions === undefined ? '' : `/provisions=${resolved.provisions.join(',')}`;
  return `${resolved.mode}/${resolved.version}/${anchors}${extent}${provisions}`;
}

/* -------------------------------------------------------------------------- */
/* Observation targets                                                         */
/* -------------------------------------------------------------------------- */

export const TARGET_RELATIONS = ['same-document', 'same-authority-subpage'] as const;
export type TargetRelation = (typeof TARGET_RELATIONS)[number];

export interface ObservationTarget {
  /** Where the reader is sent. Never altered by monitoring. */
  citationUrl: string;
  /** What monitoring fetches. */
  observationUrl: string;
  relation: TargetRelation;
  /** Present when the two differ: why the alternate target supports the same evidence. */
  reason?: string;
}

export interface TargetVerdict {
  target?: ObservationTarget;
  /** A short stable code when the alternate target is refused. */
  rejected?: string;
}

/** The registrable-ish site of a host: everything from the second label on. */
function siteOf(host: string): string {
  return host.replace(/^www\./, '');
}

/**
 * Resolve where a source should be observed.
 *
 * An alternate observation target is allowed, and it is deliberately hard to get. It must be
 * HTTPS and pass the same SSRF policy as any other fetched URL — private ranges, metadata
 * addresses, non-443 ports, userinfo and local suffixes are refused by `assessUrl`, and nothing
 * here weakens that. It must carry no credentials. It must be on the SAME SITE as the citation,
 * or a subdomain of it: "the same official authority", checked rather than asserted. And it
 * must say why, in the source record, because a target nobody justified is a target nobody can
 * review.
 *
 * What this function will never do is replace the citation destination. `citationUrl` is
 * returned unchanged in every branch, including the rejecting ones.
 */
export function resolveTarget(source: SourceRecord): TargetVerdict {
  const citationUrl = source.url;
  if (!citationUrl) return { rejected: 'no-citation-url' };

  if (!source.observationUrl || source.observationUrl === citationUrl) {
    return {
      target: { citationUrl, observationUrl: citationUrl, relation: 'same-document' },
    };
  }

  const verdict = assessUrl(source.observationUrl);
  if (!verdict.safe) return { rejected: verdict.reason ?? 'unsafe-url' };

  let citation: URL;
  let observation: URL;
  try {
    citation = new URL(citationUrl);
    observation = new URL(source.observationUrl);
  } catch {
    return { rejected: 'malformed-url' };
  }

  if (observation.username || observation.password) return { rejected: 'credentials-in-url' };
  if (observation.protocol !== 'https:') return { rejected: 'non-https-protocol' };

  const a = siteOf(observation.host);
  const b = siteOf(citation.host);
  if (!(a === b || a.endsWith(`.${b}`) || b.endsWith(`.${a}`))) {
    return { rejected: 'host-transition' };
  }

  if (!source.observationUrlReason || source.observationUrlReason.trim().length === 0) {
    return { rejected: 'unjustified-target' };
  }

  return {
    target: {
      citationUrl,
      observationUrl: source.observationUrl,
      relation: 'same-authority-subpage',
      reason: source.observationUrlReason,
    },
  };
}

/**
 * Where a run actually fetches: the resolved observation target, or the citation when there is
 * none (Wave 133). The runner used to fetch the citation unconditionally, which would have applied
 * a scope written for the target to the wrong document the first time a source declared one.
 */
export function observationAddress(
  policy: { target?: ObservationTarget },
  citationUrl: string,
): string {
  return policy.target?.observationUrl ?? citationUrl;
}
