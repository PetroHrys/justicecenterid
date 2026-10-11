import type { SourceRecord } from '../content/types';
import { SOURCES } from '../content/sources';
import { assessUrl } from './url-safety';
import { resolveTarget } from './surface';
import { NORMALIZABLE_TYPES } from './normalize';
import { PDF_MEDIA_TYPE } from './pdf';
import { CLML_MEDIA_TYPES, readsProvision } from './clml';
import { ESBIRKA_LIMITS, JSON_MEDIA_TYPES, readsStatuteFragments } from './esbirka';
import type { AccessLimitation, MonitoringMode, MonitoringPolicy } from './types';

/**
 * Which sources may be observed automatically, how, and within what limits.
 *
 * ---------------------------------------------------------------------------
 * ONE SIZE DOES NOT FIT ALL SOURCES
 * ---------------------------------------------------------------------------
 * The corpus contains a French statute on a host that answers 403 to anything without a
 * browser, an Irish recruitment booklet served as a PDF that nothing here can read, and a Dutch
 * recruitment page that is ordinary HTML. Fetching all three the same way produces, in order: a
 * false death, a fingerprint of bytes nobody can interpret, and one useful answer.
 *
 * So eligibility and mode are derived per source, from fields the registry already carries,
 * and the derivation is pure so it can be asserted.
 *
 * ---------------------------------------------------------------------------
 * A LIMITATION IS RECORDED, NEVER ROUTED AROUND
 * ---------------------------------------------------------------------------
 * `KNOWN_ACCESS_LIMITATIONS` is the list of publishers who decline automated requests. The
 * response to being declined is to stop asking and to say so in the report — not a browser
 * user agent, not a headless browser, not a proxy. Those would work, and using them would make
 * every "verified" claim on this platform rest on having ignored a publisher's stated wish.
 */

/**
 * Publishers documented as refusing automated requests.
 *
 * Seeded from what this repository already records — the `verificationMethod` comment in
 * src/content/types.ts names the French hosts, and the Wave 44 vacancy decision names the PSNI
 * one — and corrected by evidence from live runs. Each entry is a host suffix, matched against
 * the end of the hostname so that a subdomain is covered.
 */
export const KNOWN_ACCESS_LIMITATIONS: readonly AccessLimitation[] = [
  {
    host: 'legifrance.gouv.fr',
    behaviour:
      'Returns HTTP 403 to automated requests while serving the document normally to a browser.',
    editorialAction:
      'Re-read in a browser and update verifiedOn by hand. A status probe here produces a false negative on the most authoritative French source there is.',
  },
  {
    host: 'interieur.gouv.fr',
    behaviour: 'Returns HTTP 403 to automated requests.',
    editorialAction: 'Re-read in a browser and update verifiedOn by hand.',
  },
  {
    host: 'psni.police.uk',
    behaviour:
      'Returns HTTP 403 to automated requests. Recorded in the Wave 44 vacancy decision as the reason Northern Ireland has no eligibility requirement published here.',
    editorialAction:
      'Northern Ireland recruitment requirements remain unestablished. Do not infer them from the governance referral.',
  },
  {
    host: 'ohchr.org',
    behaviour: 'Returns HTTP 403 to automated requests.',
    editorialAction: 'Re-read in a browser; the instrument text is stable.',
  },
  /*
   * The four below were not assumed — they were OBSERVED. The first live run of this monitor,
   * on 2026-09-17, produced a reproducible 403 from each to a request that identified itself
   * honestly. Recording them here stops the scheduled job generating the same inconclusive
   * result every night for a source nobody can act on, which is how a queue becomes noise.
   */
  {
    host: 'sq.gouv.qc.ca',
    behaviour:
      'Returned HTTP 403 to the identified monitor on 2026-09-17, twice, from two separate runs.',
    editorialAction:
      'Sûreté du Québec pages must be re-read in a browser. The 403 is about our client, not about the document.',
  },
  {
    host: 'peraturan.bpk.go.id',
    behaviour: 'Returned HTTP 403 to the identified monitor on 2026-09-17, reproducibly.',
    editorialAction:
      'Indonesian statutory texts on the BPK regulation database must be re-read in a browser.',
  },
  {
    host: 'usmarshals.gov',
    behaviour: 'Returned HTTP 403 to the identified monitor on 2026-09-17, reproducibly.',
    editorialAction: 'Re-read in a browser; the duties page is structural and changes rarely.',
  },
  {
    host: 'aph.gov.au',
    behaviour: 'Returned HTTP 403 to the identified monitor on 2026-09-17.',
    editorialAction:
      'The Australian Constitution text must be re-read in a browser. It is the least volatile document in the corpus.',
  },
  {
    /*
     * THE ONE THAT DOES NOT ANNOUNCE ITSELF.
     *
     * Every other entry here answers 403, which is a refusal a monitor can recognise. This host
     * answers 404 — indistinguishable from a page that has been deleted, and a re-verification
     * pass very nearly recorded a live source as dead on the strength of it.
     *
     * What settled it was fetching the SITE ROOT. `https://www.unodc.org/` returned 404 as well,
     * and a live site does not 404 its own root. That is now the standing test before any source
     * is marked unreachable: try the host root, because a host declining automation can look
     * exactly like a document that has gone.
     */
    host: 'unodc.org',
    behaviour:
      'Returns HTTP 404 to an automated request — including for its own site root, which a live site does not do. The refusal is disguised as a missing page rather than announced as a 403.',
    editorialAction:
      'Never mark a source on this host as unreachable on the strength of a 404. Re-read in a browser and update verifiedOn by hand. Sources here carry no monitoring signal worth acting on.',
  },
];

/** The limitation covering a hostname, if any. */
export function accessLimitation(hostname: string): AccessLimitation | undefined {
  const host = hostname.toLowerCase();
  return KNOWN_ACCESS_LIMITATIONS.find(
    (limitation) => host === limitation.host || host.endsWith(`.${limitation.host}`),
  );
}

/**
 * Budgets. Stated here rather than at the call site so that changing one is a visible decision
 * and so a test can assert them.
 *
 * `MAX_BYTES` is the decompression ceiling as well as the transfer ceiling — the reader stops
 * counting decoded bytes at this number, so a small gzip that expands to a gigabyte is refused
 * at two megabytes rather than at the end.
 */
export const LIMITS = {
  timeoutMs: 15_000,
  /**
   * Eight mebibytes, and the number is measured rather than guessed.
   *
   * The first version used two, which is generous for a recruitment page and far too small for
   * legislation: the first live run hit the ceiling on three sources, and measuring them showed
   * the EUR-Lex page for Directive 2014/41/EU at 5.49 MiB and the Spanish Ley de Enjuiciamiento
   * Criminal at 2.17 MiB. Those are real documents, not attacks, and refusing them would have
   * excluded exactly the sources whose stability matters most.
   *
   * Eight still stops a decompression bomb — the integration test drives forty megabytes of
   * gzip through it — and 8 MiB times a concurrency of four is a bounded 32 MiB of peak memory.
   */
  maxBytes: 8 * 1024 * 1024,
  maxRedirects: 5,
  concurrency: 4,
  /** Retries are for transport flakiness only, never for a 4xx. */
  maxRetries: 1,
  retryDelayMs: 2_000,
  /**
   * Ceiling on sources touched by one run, so a misconfiguration cannot become a crawl.
   * Above the whole registry, so a deliberate `--all` is not silently truncated — the first
   * live run was cut off at 200 and reported a partial picture as a complete one.
   */
  maxSourcesPerRun: 500,
  /**
   * A whole-run deadline, distinct from the per-request timeout.
   *
   * Sized to finish comfortably inside the twenty-minute workflow timeout with room for `npm
   * ci` and the offline audits. A scale analysis showed the shape of the problem: at a hundred
   * sources a run takes ninety seconds and the worst case is six minutes, but at a thousand it
   * is fifteen minutes expected and sixty-three worst case — and being killed by the workflow
   * produces no report at all, which looks like an infrastructure fault rather than the
   * coverage shortfall it is.
   */
  runDeadlineSeconds: 600,
} as const;

/**
 * The media type a PDF-bearing source is expected to serve, in either mode. Availability mode
 * checks that the address still answers with a PDF; content mode reads the PDF's text in a
 * sandboxed extractor and requires the declared anchors in it.
 */
const PDF_TYPES = [PDF_MEDIA_TYPE] as const;

/**
 * Publishers who answer 200 and send no document (Wave 68).
 *
 * A DIFFERENT LIMITATION FROM A REFUSAL, and it earns its own list for that reason. A host in
 * `KNOWN_ACCESS_LIMITATIONS` declines automated requests, loudly, with a 403. A host here is
 * perfectly happy to answer and simply has nothing in the response: the page is assembled in the
 * browser, and what arrives is a shell.
 *
 * The distinction matters because the two fail in opposite directions. A 403 is inconclusive and
 * everything downstream knows it. A shell was, until Wave 66, `content-observed` — it normalized
 * to the empty string, the empty string hashed stably, and five sources on politiet.no sat in the
 * committed baseline sharing the hash of nothing while reporting `unchanged` every run.
 *
 * Wave 66 stops that being silent: an empty region is now `evidence-scope-missing`. This list
 * stops it being NOISY as well, by saying so once, in the policy, instead of filing the same
 * alert every week for ever.
 *
 * A source may override the host rule by declaring an `evidenceScope` of its own — that is an
 * author stating, for one page, that the served document does carry the evidence somewhere the
 * default region rule does not look.
 */
export const CLIENT_RENDERED_HOSTS: readonly AccessLimitation[] = [
  {
    host: 'politiet.no',
    behaviour:
      'Answers HTTP 200 with a streamed React shell: the served <main> holds template placeholders and normalizes to an empty document.',
    editorialAction:
      'Re-read in a browser and update verifiedOn by hand. A source here may instead declare an evidenceScope, but only if the served markup carries the evidence AND is ordered deterministically — Wave 71 found that politiet.no unit pages satisfy the first and fail the second.',
  },
  {
    /*
     * The court serves its own institutional sentence to a reader and not to the monitor. A read
     * obtained "Верховний Суд – це найвищий суд у системі судоустрою України" from this page; an
     * observation of the same URL normalizes to a document that does not contain it, and the
     * anchor came back missing.
     *
     * That is the signature of a client-rendered page, and it is NOT a refusal — the host answers,
     * and what it answers with is a shell. Recording it as declining automation would be wrong in
     * the other direction and would stop the source being watched at all.
     */
    host: 'supreme.court.gov.ua',
    behaviour:
      'Answers HTTP 200 with a client-rendered page: the served markup does not carry the institutional text a reader sees, so a content fingerprint says nothing about the document.',
    editorialAction:
      'Watch for availability only, and re-read in a browser when the page matters. A content diff here would be a fact about the shell rather than about the court.',
  },
];

function clientRendered(hostname: string): AccessLimitation | undefined {
  return CLIENT_RENDERED_HOSTS.find(
    (entry) => hostname === entry.host || hostname.endsWith(`.${entry.host}`),
  );
}

function modeFor(
  source: SourceRecord,
  url: URL,
): { mode: MonitoringMode; limitation?: string; expectedContentTypes?: readonly string[] } {
  const limitation = accessLimitation(url.hostname);
  if (limitation) {
    return { mode: 'manual-only', limitation: limitation.behaviour };
  }
  if (source.verificationMethod === 'offline') {
    return { mode: 'manual-only', limitation: 'Verified offline; there is nothing to fetch.' };
  }
  /*
   * CONTENT, read through the provision model (Wave 133), when the record says so. The scope's
   * mode decides this, never the host: the model reads any CLML document whose root says it is
   * one, and the record must also declare where that document is served — the observation target
   * the route-equivalence gate checks. See docs/research/wave-133-legislation-evidence-model.md.
   */
  if (readsProvision(source.evidenceScope)) {
    return { mode: 'content', expectedContentTypes: CLML_MEDIA_TYPES };
  }
  /*
   * CONTENT, read from the official Czech Collection of Laws' document service by the statute
   * reader (Wave 159), when the record says so — again decided by the scope, never the host.
   */
  if (readsStatuteFragments(source.evidenceScope)) {
    return { mode: 'content', expectedContentTypes: JSON_MEDIA_TYPES };
  }
  if (/\.pdf($|\?)/i.test(url.pathname + url.search)) {
    /*
     * CONTENT, when and only when the record declares what the text must contain (Wave 131).
     *
     * The extractor approved in docs/research/wave-130-pdf-extraction-decision.md turns a PDF into
     * text in a sandboxed child process. Text is not evidence until an author has said which
     * sentences it must carry, so a PDF is content-monitored only under a declared evidence scope,
     * and the observation-surface audit refuses a PDF scope that declares no anchors. A PDF with
     * no scope stays availability-only, which is still true of it: nobody has said what its text
     * is supposed to prove.
     */
    if (source.evidenceScope) {
      return { mode: 'content', expectedContentTypes: PDF_TYPES };
    }
    /*
     * The limitation here used to say that official PDFs commonly embed a generation timestamp
     * which changes the bytes without changing the document. That was a claim about PDFs in
     * general, applied by file extension, and it had never been measured against the nine
     * documents it governs. It was measured, and it is false of every one of them: all nine are
     * byte-identical across successive fetches, eight serve an ETag, and all nine serve a
     * Last-Modified — one of them dated 2015. They are static files.
     *
     * Wave 124 kept the mode because there was then no PDF reader here. Wave 130 approved one in
     * writing and Wave 131 built it, so that reason has been retired rather than left standing.
     * The part of the argument that never depended on the reader still holds for a PDF with no
     * scope: nothing has been named that its text must contain, and fingerprinting the bytes
     * instead would compare reliably while naming nothing — the shape the observation-surface
     * audit refuses everywhere else, and the shape that once let five sources share the hash of
     * an empty document.
     *
     * The measurements are in docs/research/wave-124-binary-monitoring-decision.md, and the
     * extractor decision in docs/research/wave-130-pdf-extraction-decision.md.
     */
    return {
      mode: 'availability',
      limitation:
        'PDF. Checked for availability only: there is no declared evidence scope, its text is read only when the record names the passages it must contain, and a fingerprint of the bytes would compare reliably while asserting nothing about the document.',
    };
  }
  /*
   * AFTER the availability branch, deliberately. The limitation is about pages assembled in a
   * browser, not about the host: politiet.no serves a streamed React shell for its HTML and a
   * perfectly ordinary PDF from the same domain. Checking the host first demoted that PDF to
   * manual-only, which is the mirror of the defect this list exists to fix — a rule that is
   * broader than its evidence.
   */
  const shell = clientRendered(url.hostname);
  if (shell && !source.evidenceScope) {
    /*
     * AVAILABILITY, not manual-only (Wave 71).
     *
     * Wave 68 made these manual-only, which means never fetched, and that throws away the one
     * thing a shell still proves: the URL resolves. A moved or deleted page is the commonest
     * failure a monitor exists to catch, and refusing to look for it because the CONTENT cannot
     * be compared confuses two different questions.
     *
     * This is the mode's existing justification applied to a new instance rather than a new
     * idea. `availability` is for documents a fingerprint cannot say anything useful about, and
     * there are two ways that happens: nothing can read the document, or its bytes change
     * between fetches for reasons that are not editorial.
     *
     * A page whose server streams the same content in a different DOM order on different
     * requests is the second, and it was measured rather than assumed: Wave 71 found three
     * politiet.no pages producing two distinct fingerprints across four fetches with identical
     * lengths, and Wave 124 reproduced it on all four — different bytes on two immediate
     * fetches, and neither an ETag nor a Last-Modified offered.
     *
     * These pages are in fact the corpus's ONLY measured instance of byte-instability. The PDFs
     * were long described as the worked example and are not: all nine are byte-identical across
     * fetches. See docs/research/wave-124-binary-monitoring-decision.md.
     */
    return {
      mode: 'availability',
      limitation: shell.behaviour,
      expectedContentTypes: NORMALIZABLE_TYPES,
    };
  }
  return { mode: 'content' };
}

/** The observation policy for one source. Pure. */
export function policyFor(source: SourceRecord): MonitoringPolicy {
  const base = {
    sourceId: source.id,
    timeoutMs: LIMITS.timeoutMs,
    /* The statute reader's own, tighter ceiling per response (Wave 159); everything else unchanged. */
    maxBytes: readsStatuteFragments(source.evidenceScope)
      ? ESBIRKA_LIMITS.maxBytes
      : LIMITS.maxBytes,
    maxRedirects: LIMITS.maxRedirects,
    volatility: source.volatility,
    campaignAnchor: source.campaignAnchor,
  };

  if (!source.url) {
    return {
      ...base,
      eligible: false,
      mode: 'manual-only',
      limitation: 'No URL. This source is a book, a printed record, or an offline document.',
      expectedContentTypes: [],
    };
  }

  const verdict = assessUrl(source.url);
  if (!verdict.safe) {
    return {
      ...base,
      eligible: false,
      mode: 'manual-only',
      limitation: `URL rejected by the safety policy: ${verdict.reason}.`,
      expectedContentTypes: [],
    };
  }

  const url = new URL(source.url);
  const { mode, limitation, expectedContentTypes } = modeFor(source, url);

  /*
   * An alternate observation target is resolved here, where eligibility already lives, so a
   * refused target cannot silently fall back to fetching the citation URL under a scope written
   * for a different page. A source that declares a target this policy will not accept is
   * manual-only: the author asked for something specific, and quietly doing something else
   * would be worse than stopping.
   */
  const targetVerdict = resolveTarget(source);
  if (!targetVerdict.target) {
    return {
      ...base,
      eligible: false,
      mode: 'manual-only',
      limitation: `Declared observation target refused: ${targetVerdict.rejected}.`,
      expectedContentTypes: [],
    };
  }

  return {
    ...base,
    eligible: mode !== 'manual-only',
    mode,
    limitation,
    /*
     * What this source is expected to SERVE, which is not always decided by the mode. A PDF in
     * availability mode expects a PDF; an HTML page in availability mode because its markup is
     * not deterministically ordered still expects HTML, and treating it as a PDF would report
     * `unsupported-content` on every run.
     */
    expectedContentTypes:
      expectedContentTypes ??
      (mode === 'content' ? NORMALIZABLE_TYPES : mode === 'availability' ? PDF_TYPES : []),
    evidenceScope: source.evidenceScope,
    target: targetVerdict.target,
  };
}

/**
 * Sources whose freshness this platform actively manages.
 *
 * The monitored set is the CLASSIFIED set — the sources carrying a volatility, which is the
 * same set the review queue schedules. That boundary is deliberate: monitoring a source nobody
 * has committed to re-reading produces a signal with no owner, and an unowned signal is noise
 * with a timestamp.
 */
export function monitoredSources(
  sources: readonly SourceRecord[] = SOURCES,
): readonly SourceRecord[] {
  /*
   * This used to read `Boolean(source.volatility)`, and it worked for as long as the sources that
   * were classified and the sources that were watched were the same set — which they were only
   * because one wave introduced both.
   *
   * Classifying the rest of the corpus for the re-verification programme broke the coincidence and
   * showed what it had been hiding: enrolment in monitoring costs a recurring fetch, an accepted
   * baseline and a place in the fail-closed publication check, while classification for freshness
   * costs nothing and should apply to every source. Keying the expensive decision off the free one
   * meant a bookkeeping edit could enrol 337 sources in a network programme as a side effect, and
   * it very nearly did.
   *
   * Enrolment is now stated on the record. The set is unchanged: it is exactly the sources that
   * already held an accepted baseline.
   */
  return sources.filter((source) => source.monitored === true);
}

/**
 * The floor a source must clear before enrolment is even a question.
 *
 * Three conditions, all machine-checkable, each of which makes a monitoring signal meaningless if
 * broken:
 *
 *   1. It was READ. A monitor compares against what the source said; if nobody established that,
 *      a difference means nothing.
 *   2. It is REQUESTABLE. Not on a host this repository documents as declining automated requests,
 *      because the programme would otherwise generate refusals and call them signals.
 *   3. Its facts CAN change. Not `fixed` — watching a judgment or a dated report for content
 *      change is watching for something that cannot happen.
 *
 * The fourth condition is that somebody decided, and it is not here because it cannot be: that is
 * the `monitored` field, and the whole reason the field exists rather than being derived.
 *
 * Passing this floor does not earn enrolment. 203 sources cited by published country pages pass it
 * and are not enrolled, because enrolling them would roughly triple the programme's recurring
 * network cost for a population that is overwhelmingly consolidated statute, where a text diff is
 * a much blunter instrument than reading the amending instrument.
 */
export function meetsMonitoringFloor(source: SourceRecord): boolean {
  if (source.verificationMethod !== 'content-confirmed') return false;
  if (!source.url) return false;
  if (source.volatility === 'fixed') return false;
  try {
    if (accessLimitation(new URL(source.url).hostname)) return false;
  } catch {
    return false;
  }
  return true;
}

/** Sources NOT enrolled in monitoring — printed by the plan audit rather than left to inference. */
export function unmonitoredSources(
  sources: readonly SourceRecord[] = SOURCES,
): readonly SourceRecord[] {
  return sources.filter((source) => source.monitored !== true);
}

/** The eligible subset, with its policy, in a stable order. */
export function monitoringPlan(
  sources: readonly SourceRecord[] = monitoredSources(),
): { source: SourceRecord; policy: MonitoringPolicy }[] {
  return sources
    .map((source) => ({ source, policy: policyFor(source) }))
    .sort((a, b) => a.source.id.localeCompare(b.source.id));
}
