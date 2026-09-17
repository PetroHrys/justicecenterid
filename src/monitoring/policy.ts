import type { SourceRecord } from '../content/types';
import { SOURCES } from '../content/sources';
import { assessUrl } from './url-safety';
import { resolveTarget } from './surface';
import { NORMALIZABLE_TYPES } from './normalize';
import type { AccessLimitation, MonitoringMode, MonitoringPolicy } from './types';

/**
 * Which sources may be observed automatically, how, and within what limits.
 *
 * ---------------------------------------------------------------------------
 * ONE SIZE DOES NOT FIT ALL SOURCES
 * ---------------------------------------------------------------------------
 * The corpus contains a French statute on a host that answers 403 to anything without a
 * browser, an Irish PDF whose bytes carry a generation timestamp, and a Dutch recruitment page
 * that is ordinary HTML. Fetching all three the same way produces, in order: a false death, a
 * change every single night, and one useful answer.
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
 * Media types a PDF-bearing source is checked for. PDFs are `availability` mode: many official
 * PDFs embed a generation or modification timestamp, so their bytes differ on every fetch while
 * the document is word-for-word identical. Fingerprinting them would manufacture a change every
 * run, and a monitor that is wrong every night is one nobody reads.
 */
const PDF_TYPES = ['application/pdf'] as const;

function modeFor(
  source: SourceRecord,
  url: URL,
): { mode: MonitoringMode; limitation?: string } {
  const limitation = accessLimitation(url.hostname);
  if (limitation) {
    return { mode: 'manual-only', limitation: limitation.behaviour };
  }
  if (source.verificationMethod === 'offline') {
    return { mode: 'manual-only', limitation: 'Verified offline; there is nothing to fetch.' };
  }
  if (/\.pdf($|\?)/i.test(url.pathname + url.search)) {
    return {
      mode: 'availability',
      limitation:
        'PDF. Checked for availability only, because official PDFs commonly embed a generation timestamp that changes the bytes without changing the document.',
    };
  }
  return { mode: 'content' };
}

/** The observation policy for one source. Pure. */
export function policyFor(source: SourceRecord): MonitoringPolicy {
  const base = {
    sourceId: source.id,
    timeoutMs: LIMITS.timeoutMs,
    maxBytes: LIMITS.maxBytes,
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
  const { mode, limitation } = modeFor(source, url);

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
    expectedContentTypes:
      mode === 'content' ? NORMALIZABLE_TYPES : mode === 'availability' ? PDF_TYPES : [],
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
  return sources.filter((source) => Boolean(source.volatility));
}

/** The eligible subset, with its policy, in a stable order. */
export function monitoringPlan(
  sources: readonly SourceRecord[] = monitoredSources(),
): { source: SourceRecord; policy: MonitoringPolicy }[] {
  return sources
    .map((source) => ({ source, policy: policyFor(source) }))
    .sort((a, b) => a.source.id.localeCompare(b.source.id));
}
