import {
  fingerprint,
  isNormalizable,
  normalizeScoped,
  NORMALIZER_VERSION,
  resolveScope,
  unsupportedScope,
  type ScopedEvidence,
} from './normalize';
import {
  fingerprintPdf,
  normalizePdfText,
  PDF_MEDIA_TYPE,
  pdfNormalizerVersion,
  pdfObservationOutcome,
  readsPdf,
  type PdfExtraction,
} from './pdf';
import {
  CLML_MEDIA_TYPES,
  CLML_MODEL_VERSION,
  currencyDigest,
  provisionFingerprint,
  readProvisionDocument,
  readsProvision,
  type ProvisionReading,
} from './clml';
import { DEFAULT_SCOPE_MODE, scopeIdentity, type EvidenceScope } from './surface';
import { readsStatuteFragments } from './esbirka';
import { processingVersion } from './decode';
import type { MonitoringPolicy, Observation, ObservationOutcome } from './types';

/**
 * Turning a transport result into an observation. Pure, and this is where the honesty lives.
 *
 * ---------------------------------------------------------------------------
 * THE TWO MISREADINGS THIS FILE EXISTS TO PREVENT
 * ---------------------------------------------------------------------------
 * 1. "It answered 200, so the source is verified." It is not. A 200 proves a server responded;
 *    it proves nothing about whether the document still says what the citation claims. This
 *    file never emits anything called `verified`, and the word does not appear in the outcome
 *    vocabulary at all.
 *
 * 2. "It answered 403, so the source is dead." It is not. Several publishers in this corpus
 *    serve their documents to a browser and refuse an automated request. That outcome is
 *    `access-blocked`, whose severity is `inconclusive`, and nothing downstream may act on it
 *    as if the document had gone.
 *
 * The runner passes time in. Nothing here reads a clock, opens a socket, or touches a disk,
 * which is what lets the whole state machine be driven from fixtures.
 */

/** What the transport layer managed to obtain. */
export interface TransportResult {
  /** HTTP status, when a response was received at all. */
  status?: number;
  /** Raw `content-type` header, parameters included. */
  contentType?: string;
  /** Decoded body. Absent when the policy asked only for availability, or on failure. */
  body?: string;
  /**
   * Raw bytes of a PDF the server said was a PDF, held only between the transport and the
   * extractor. The runner removes them before this layer classifies anything; they are never
   * stored, never logged, and never part of an observation.
   */
  bodyBytes?: Uint8Array;
  /** Whether the byte ceiling stopped the read before the body ended. */
  truncated?: boolean;
  /** Where the request ended after redirects. */
  finalUrl?: string;
  /** Redirect hops followed. */
  redirects?: number;
  /**
   * A short transport failure code — `timeout`, `dns`, `connection`, `decode`, or an
   * unsafe-URL reason. Never a message from an exception: those carry paths and hostnames,
   * and this string is written to a report.
   */
  failure?: 'timeout' | 'dns' | 'connection' | 'decode' | 'unsafe-url' | 'too-large';
  /** The safety reason, when `failure` is `unsafe-url`. */
  unsafeReason?: string;
  /**
   * Why a text body could not be decoded, when `failure` is `decode` (Wave 148): `stream`, or
   * `malformed:<encoding>` / `unsupported-encoding:<label>`. A short code, never body text.
   */
  decodeReason?: string;
  /**
   * The canonical encoding the body was decoded in, and where that came from (Wave 148). Absent
   * for a body supplied without one, which is read as UTF-8 — the only encoding text ever had
   * before this field existed.
   */
  encoding?: string;
  encodingSource?: string;
  /**
   * What the sandboxed PDF extractor returned, when the policy reads PDF text. The runner fills
   * this in; the pure layer only interprets it. The bytes themselves never reach this layer.
   */
  pdf?: PdfExtraction;
}

/**
 * Bodies that are a challenge page rather than the document.
 *
 * Narrow on purpose. A broad heuristic here would reclassify real documents — plenty of
 * legitimate pages mention "captcha" — so this matches only the interstitial markers that no
 * editorial page carries, and it applies only when the status was otherwise a success.
 */
const CHALLENGE_MARKERS = [
  'cf-browser-verification',
  'cf_chl_opt',
  'just a moment...',
  '/cdn-cgi/challenge-platform/',
  'incapsula incident id',
  '_incapsula_resource',
  'attention required! | cloudflare',
];

function looksLikeChallenge(body: string): boolean {
  const head = body.slice(0, 4096).toLowerCase();
  return CHALLENGE_MARKERS.some((marker) => head.includes(marker));
}

function mediaType(contentType: string | undefined): string | undefined {
  return contentType?.split(';')[0]?.trim().toLowerCase();
}

/** The outcome, from status and content type alone. */
export function classifyOutcome(
  result: TransportResult,
  policy: MonitoringPolicy,
): { outcome: ObservationOutcome; diagnostic?: string } {
  if (!policy.eligible) {
    return { outcome: 'not-eligible', diagnostic: policy.mode };
  }

  if (result.failure === 'unsafe-url') {
    return { outcome: 'rejected-unsafe-url', diagnostic: result.unsafeReason ?? 'unsafe-url' };
  }
  if (result.failure === 'timeout') return { outcome: 'timeout', diagnostic: 'deadline' };
  if (result.failure === 'too-large') {
    return { outcome: 'malformed-response', diagnostic: 'byte-ceiling' };
  }
  if (result.failure === 'decode') {
    /* A body that could not be decoded as declared: no text, so no fingerprint, no acceptance and
       no lease renewal — the reason travels with it so an editor can see which encoding failed. */
    return {
      outcome: 'malformed-response',
      diagnostic: result.decodeReason
        ? `undecodable-body:${result.decodeReason}`
        : 'undecodable-body',
    };
  }
  if (result.failure === 'dns') return { outcome: 'unreachable', diagnostic: 'dns' };
  if (result.failure === 'connection') {
    return { outcome: 'unreachable', diagnostic: 'connection' };
  }

  const status = result.status;
  if (status === undefined) return { outcome: 'unreachable', diagnostic: 'no-response' };

  if (status === 429) return { outcome: 'rate-limited', diagnostic: 'status-429' };
  if (status === 401 || status === 403 || status === 451) {
    return { outcome: 'access-blocked', diagnostic: `status-${status}` };
  }
  if (status === 404 || status === 410) {
    return { outcome: 'not-found', diagnostic: `status-${status}` };
  }
  if (status >= 500) return { outcome: 'unreachable', diagnostic: `status-${status}` };
  /*
   * A 3xx reaching classification means the transport could not follow it — a redirect with no
   * Location header. Falling through to the content branch would have classified it on its
   * (absent) content type and reported `unsupported-content`, which is a statement about a
   * document that was never served. An integration test caught exactly that.
   */
  if (status >= 300 && status < 400) {
    return { outcome: 'unreachable', diagnostic: 'redirect-without-location' };
  }
  if (status < 200 || status >= 400) {
    return { outcome: 'unreachable', diagnostic: `status-${status}` };
  }

  /*
   * A challenge page arrives as a 200 with a body that is not the document. Treating it as
   * content would fingerprint the challenge and report a change the moment the challenge
   * rotates its token — a monitor reporting on its own blocking.
   */
  if (result.body && looksLikeChallenge(result.body)) {
    return { outcome: 'access-blocked', diagnostic: 'bot-challenge' };
  }

  if (result.truncated) return { outcome: 'malformed-response', diagnostic: 'byte-ceiling' };

  const media = mediaType(result.contentType);
  if (policy.mode === 'availability') {
    if (media && !policy.expectedContentTypes.includes(media)) {
      return { outcome: 'unsupported-content', diagnostic: media };
    }
    return { outcome: 'availability-observed' };
  }

  /*
   * A source content-monitored through its PDF text. The media type is checked here, before
   * anything the extractor said is believed: a `.pdf` address that starts answering with an HTML
   * page is a fact about the document, and reading that page as the PDF's evidence would be the
   * soft-404 failure in a new form.
   */
  if (readsPdf(policy.expectedContentTypes, policy.mode)) {
    if (media !== PDF_MEDIA_TYPE) {
      return {
        outcome: 'extraction-failed',
        diagnostic: `pdf:wrong-media-type:${media ?? 'none'}`,
      };
    }
    if (!result.pdf) return { outcome: 'extractor-error', diagnostic: 'pdf:not-run' };
    return pdfObservationOutcome(result.pdf);
  }

  /*
   * A source read through the provision model (Wave 133). Only a document served as XML is read:
   * an HTML page at the observation address is a fact about the route, reported as unreadable
   * evidence, and is never put through the HTML normalizer under a scope written for a provision.
   */
  if (readsProvision(policy.evidenceScope)) {
    if (!media || !(CLML_MEDIA_TYPES as readonly string[]).includes(media)) {
      return {
        outcome: 'extraction-failed',
        diagnostic: `clml:wrong-media-type:${media ?? 'none'}`,
      };
    }
    if (result.body === undefined)
      return { outcome: 'malformed-response', diagnostic: 'no-body' };
    return { outcome: 'content-observed' };
  }

  /*
   * One request of the official statute reader (Wave 159). JSON from the document service is the
   * only thing it reads; anything else at that address is unreadable evidence, never normalized.
   * The observation itself is assembled from every request by readStatute in ./esbirka.
   */
  if (readsStatuteFragments(policy.evidenceScope)) {
    if (media !== 'application/json') {
      return {
        outcome: 'extraction-failed',
        diagnostic: `esbirka:wrong-media-type:${media ?? 'none'}`,
      };
    }
    if (result.body === undefined)
      return { outcome: 'malformed-response', diagnostic: 'no-body' };
    return { outcome: 'content-observed' };
  }

  if (!isNormalizable(result.contentType)) {
    return { outcome: 'unsupported-content', diagnostic: media ?? 'no-content-type' };
  }
  if (result.body === undefined) {
    return { outcome: 'malformed-response', diagnostic: 'no-body' };
  }

  return { outcome: 'content-observed' };
}

/**
 * The stored record.
 *
 * `observedAt` is a parameter. That is the whole determinism rule in one signature: every test
 * in this system passes a frozen instant, so an unchanged commit produces an identical record
 * today and in five years.
 */
export function buildObservation(
  policy: MonitoringPolicy,
  requestedUrl: string,
  result: TransportResult,
  observedAt: string,
): Observation {
  const { outcome, diagnostic } = classifyOutcome(result, policy);

  const observation: Observation = {
    sourceId: policy.sourceId,
    requestedUrl,
    observedAt,
    outcome,
  };

  if (result.finalUrl && result.finalUrl !== requestedUrl)
    observation.finalUrl = result.finalUrl;
  if (result.redirects) observation.redirects = result.redirects;
  if (result.status !== undefined) observation.status = result.status;
  const media = mediaType(result.contentType);
  if (media) observation.contentType = media;
  if (diagnostic) observation.diagnostic = diagnostic;

  if (outcome === 'content-observed' && result.pdf?.outcome === 'text-extracted') {
    const extractor = result.pdf.extractor ?? 'unknown';
    const scoped = scopePdf(result.pdf, policy.evidenceScope);
    observation.scopeIdentity = scoped.diagnostics.scopeIdentity;
    observation.scopeOutcome = scoped.outcome;
    observation.signals = scoped.signals;
    if (scoped.outcome === 'scope-found') {
      observation.fingerprint = fingerprintPdf(scoped.text, extractor);
      observation.normalizerVersion = pdfNormalizerVersion(extractor);
    } else {
      /* Extracted is not anchored: text without the declared anchors is not the evidence. */
      observation.outcome = 'evidence-scope-missing';
      observation.diagnostic = scoped.diagnostics.missingAnchor
        ? `${scoped.outcome}:anchor`
        : scoped.outcome;
    }
  } else if (
    outcome === 'content-observed' &&
    result.body !== undefined &&
    readsProvision(policy.evidenceScope)
  ) {
    observeProvision(observation, result.body, policy, requestedUrl, result.encoding);
  } else if (outcome === 'content-observed' && result.body !== undefined) {
    const scoped = normalizeScoped(result.body, policy.evidenceScope);
    observation.scopeIdentity = scoped.diagnostics.scopeIdentity;
    observation.scopeOutcome = scoped.outcome;
    observation.signals = scoped.signals;

    if (scoped.outcome === 'scope-found') {
      /* The decoding path is part of the version (Wave 148): UTF-8 keeps html-text-2 exactly; any
         other encoding is named, and so is never compared with text decoded differently. */
      const version = processingVersion(NORMALIZER_VERSION, result.encoding);
      observation.fingerprint = fingerprint(scoped.text, version);
      observation.normalizerVersion = version;
    } else {
      /*
       * No fingerprint, and a different outcome. Fingerprinting a region that was not found is
       * how the empty string became five sources' accepted evidence; the outcome changes so
       * that every downstream rule — comparability, classification, lease renewal — sees a
       * failure rather than a document.
       */
      observation.outcome = 'evidence-scope-missing';
      observation.diagnostic = scoped.diagnostics.missingAnchor
        ? `${scoped.outcome}:anchor`
        : scoped.outcome;
    }
  } else if (outcome === 'content-observed' || outcome === 'availability-observed') {
    observation.scopeIdentity = scopeIdentity(policy.evidenceScope);
  }

  return observation;
}

/**
 * The evidence region of a PDF: the whole extracted text, under the `document` mode.
 *
 * `body` is refused rather than reinterpreted. It means "ignore <main> and read the page chrome",
 * which has no meaning for a PDF, and a scope that means nothing must stop rather than be guessed.
 */
function scopePdf(extraction: PdfExtraction, scope?: EvidenceScope): ScopedEvidence {
  if ((scope?.mode ?? DEFAULT_SCOPE_MODE) !== 'document') return unsupportedScope(scope);
  const text = normalizePdfText(extraction.pageTexts ?? []);
  return resolveScope(
    text,
    { textLength: text.length, headingCount: 0, linkCount: 0, pageCount: extraction.pages },
    scope,
  );
}

/**
 * Read one cited provision out of its CLML and record evidence and currency separately.
 *
 * The provision is identified by the CITATION, not by the address that was fetched: the XML lives
 * at an observation target, and the element read is the one whose DocumentURI is the page a reader
 * is sent to. Every failure is explicit and carries no fingerprint.
 */
function observeProvision(
  observation: Observation,
  body: string,
  policy: MonitoringPolicy,
  requestedUrl: string,
  encoding?: string,
): void {
  const scope = policy.evidenceScope;
  observation.scopeIdentity = scopeIdentity(scope);
  const citation = policy.target?.citationUrl ?? requestedUrl;
  const read = readProvisionDocument(body, citation);

  if (!read.ok && read.failure === 'provision-missing') {
    /* The document answered and the cited provision is not in it: missing, never unchanged. */
    observation.outcome = 'evidence-scope-missing';
    observation.scopeOutcome = 'scope-missing';
    observation.diagnostic = 'clml:provision-missing';
    return;
  }
  if (!read.ok) {
    /* Not a document this model can read. Unreadable evidence, never unchanged. */
    observation.outcome = 'extraction-failed';
    observation.diagnostic = `clml:${read.failure}`;
    return;
  }

  const reading = read.reading;
  const scoped = resolveScope(
    reading.text,
    { textLength: reading.text.length, headingCount: 0, linkCount: 0 },
    scope,
  );
  observation.scopeOutcome = scoped.outcome;
  observation.signals = scoped.signals;
  if (scoped.outcome !== 'scope-found') {
    observation.outcome = 'evidence-scope-missing';
    observation.diagnostic = reading.repealed
      ? 'clml:repealed'
      : scoped.diagnostics.missingAnchor
        ? `${scoped.outcome}:anchor`
        : scoped.outcome;
    return;
  }

  if (scope?.extent !== undefined && reading.extent !== scope.extent) {
    /*
     * The record states the extent its claim relies on, and the publisher's data now states
     * another. Something the author declared is not there: a scope not found, for a person.
     */
    observation.outcome = 'evidence-scope-missing';
    observation.scopeOutcome = 'anchor-missing';
    observation.diagnostic = `clml:extent-differs:${reading.extent ?? 'none'}`;
    return;
  }

  const version = processingVersion(CLML_MODEL_VERSION, encoding);
  observation.fingerprint = provisionFingerprint(reading, version);
  observation.normalizerVersion = version;
  observation.currencyDigest = currencyDigest(reading, version);
  observation.currencyEffects = reading.currencyEffects.length;
  observation.otherEffects = reading.otherEffects;
  observation.diagnostic = provisionSummary(reading);
}

/** A bounded summary for an editor: structural values and counts, never provision text. */
function provisionSummary(reading: ProvisionReading): string {
  const status =
    reading.status ?? (reading.match === 'false' ? 'not-the-version-requested' : 'in-force');
  return `clml:edition=${reading.edition ?? 'unknown'};extent=${reading.extent ?? 'unknown'};status=${status};pending=${reading.currencyEffects.length}`;
}

/** Whether an outcome says anything at all about the document. */
export function isConclusive(outcome: ObservationOutcome): boolean {
  return outcome === 'content-observed' || outcome === 'availability-observed';
}
