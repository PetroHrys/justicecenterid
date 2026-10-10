import { fingerprint, resolveScope } from './normalize';
import { scopeIdentity } from './surface';
import type { MonitoringPolicy, Observation, ObservationOutcome } from './types';

/**
 * Wave 159 — the official Czech statute reader.
 *
 * Reads the cited provisions of ONE FIXED EDITION of a Czech statute from e-Sbírka's own document
 * service, and the act's version chain beside them. It is a reader for those documents and not a
 * JSON mode: it validates the publisher's shapes field by field, keeps only the statute's words in
 * the order they are served, and refuses everything else. The model, its endpoints and its limits
 * are fixed in docs/research/wave-159-official-czech-statute-reader.md.
 *
 * Everything here is pure. The requests are made by scripts/monitoring/esbirka-observe.mjs through
 * the monitor's ordinary transport; this module only judges what came back.
 */

/*
 * 2 since Wave 160. Version 1 (Wave 159) was built against shapes inferred from the service and
 * never produced an accepted observation: on first contact with the live service it refused every
 * real response, because real histories list five kinds of version it did not know and real
 * fragments carry an anchor after the edition. Nothing was ever stored under version 1.
 */
export const STATUTE_FRAGMENTS_VERSION = 'statute-fragments-2';
export const ESBIRKA_ORIGIN = 'https://e-sbirka.gov.cz';
export const ESBIRKA_API_PREFIX = '/sbr-cache/dokumenty-sbirky/';
export const JSON_MEDIA_TYPES = ['application/json'] as const;

export const ESBIRKA_LIMITS = {
  /** Fragment pages read for one edition; the largest act measured needed four. */
  maxPages: 8,
  /** Detail + history + pages. */
  maxRequests: 10,
  maxFragments: 8000,
  /** Per response: tighter than the monitor's general 8 MiB; the largest measured page was 2.4 MB. */
  maxBytes: 4 * 1024 * 1024,
  /** Versions listed in a history before it is treated as an unsupported shape. */
  maxVersions: 500,
  /** For the whole observation, across every request. */
  deadlineMs: 120_000,
} as const;

/*
 * The publisher's own list of version kinds (typ znění), as its front end defines them. A kind not
 * on it is an unsupported shape, never guessed at.
 */
const STATUSES = new Set([
  'AKTUALNI',
  'AKTUALNI_NEUCINNE',
  'AKTUALNI_CASTECNE_UCINNE',
  'VYHLASENE',
  'MINULE',
  'MINULE_NEUCINNE',
  'MINULE_CASTECNE_UCINNE',
  'BUDOUCI',
]);
/* The current version, whether or not it has taken effect; a history lists at most one. */
const CURRENT = new Set(['AKTUALNI', 'AKTUALNI_NEUCINNE', 'AKTUALNI_CASTECNE_UCINNE']);
/* Versions whose text has had legal effect, in whole or in part: the only ones read as evidence. */
const READABLE = new Set([
  'AKTUALNI',
  'AKTUALNI_CASTECNE_UCINNE',
  'MINULE',
  'MINULE_CASTECNE_UCINNE',
]);
/* Versions whose text has not yet taken effect. */
const PROSPECTIVE = new Set(['BUDOUCI', 'AKTUALNI_NEUCINNE']);
/*
 * A fragment's own address: the edition, then optionally its anchor within the document, such as
 * `#par_1-odst_2` or a footnote's `#ppc_14:2`. Measured on 17,185 live fragments across ten acts
 * (Wave 160): every anchor uses these characters and none is longer than 33.
 */
const FRAGMENT_ANCHOR = /^#[a-z0-9_:-]{1,64}$/;
const EDITION_PATH = /^\/sb\/(\d{4})\/(\d{1,5})\/(\d{4}-\d{2}-\d{2})$/;
const SELECTOR = /^[a-z]+_[0-9]+[a-z]?$/;

export function readsStatuteFragments(scope: { mode?: string } | undefined): boolean {
  return scope?.mode === 'statute-fragments';
}

/* -------------------------------------------------------------------------- */
/* Identity                                                                    */
/* -------------------------------------------------------------------------- */

export interface EditionAddress {
  /** `/sb/2011/372` */
  act: string;
  /** `/sb/2011/372/2026-07-01` — the fixed edition the record cites. */
  edition: string;
  year: string;
  number: string;
  date: string;
}

/**
 * The edition an observation address names, or undefined when the address is anything other than
 * the document service's own path for one fixed edition. No query, no fragment, no other host.
 */
export function parseEditionAddress(observationUrl: string): EditionAddress | undefined {
  let url: URL;
  try {
    url = new URL(observationUrl);
  } catch {
    return undefined;
  }
  if (url.origin !== ESBIRKA_ORIGIN || url.search !== '' || url.hash !== '') return undefined;
  if (url.username || url.password) return undefined;
  if (!url.pathname.startsWith(ESBIRKA_API_PREFIX)) return undefined;
  const rest = url.pathname.slice(ESBIRKA_API_PREFIX.length);
  /* The edition is ONE path segment, its slashes percent-encoded, exactly as the service expects. */
  if (rest.includes('/') || rest.length === 0) return undefined;
  let decoded: string;
  try {
    decoded = decodeURIComponent(rest);
  } catch {
    return undefined;
  }
  const m = EDITION_PATH.exec(decoded);
  if (!m) return undefined;
  return {
    act: `/sb/${m[1]}/${m[2]}`,
    edition: decoded,
    year: m[1]!,
    number: m[2]!,
    date: m[3]!,
  };
}

/** The requests an observation makes, all on the service's own host and prefix. */
export function requestUrls(a: EditionAddress): {
  detail: string;
  history: string;
  page: (n: number) => string;
} {
  const doc = (s: string) => `${ESBIRKA_ORIGIN}${ESBIRKA_API_PREFIX}${encodeURIComponent(s)}`;
  return {
    detail: doc(a.edition),
    history: `${doc(a.act)}/historie`,
    page: (n: number) => `${doc(a.edition)}/fragmenty?cisloStranky=${n}`,
  };
}

/* -------------------------------------------------------------------------- */
/* Shapes                                                                      */
/* -------------------------------------------------------------------------- */

type Rec = Record<string, unknown>;
const isRecord = (v: unknown): v is Rec =>
  typeof v === 'object' && v !== null && !Array.isArray(v);
const optString = (v: unknown): string | undefined => (typeof v === 'string' ? v : undefined);

export type Read<T> = { ok: true; value: T } | { ok: false; reason: string };
const fail = <T>(reason: string): Read<T> => ({ ok: false, reason });

export interface EditionDetail {
  status: string;
  from?: string;
  to?: string;
}

export function readDetail(body: unknown, a: EditionAddress): Read<EditionDetail> {
  if (!isRecord(body)) return fail('detail-shape');
  if (body.staleUrl !== a.edition) return fail('wrong-edition');
  const status = body.typZneni;
  if (typeof status !== 'string' || !STATUSES.has(status)) return fail('detail-status');
  const citation = optString(body.zkracenaCitace);
  if (!citation || !citation.includes(`${a.number}/${a.year}`)) return fail('wrong-act');
  return {
    ok: true,
    value: {
      status,
      from: optString(body.datumUcinnostiZneniOd),
      to: optString(body.datumUcinnostiZneniDo),
    },
  };
}

export interface ListedVersion {
  edition: string;
  status: string;
  from?: string;
  to?: string;
}

/** The act's version chain, in the order the service lists it. */
export function readHistory(body: unknown, a: EditionAddress): Read<ListedVersion[]> {
  if (!isRecord(body) || !Array.isArray(body.historie)) return fail('history-shape');
  if (body.historie.length === 0 || body.historie.length > ESBIRKA_LIMITS.maxVersions) {
    return fail('history-shape');
  }
  const versions: ListedVersion[] = [];
  for (const item of body.historie) {
    if (!isRecord(item)) return fail('history-shape');
    const edition = item.staleUrl;
    const status = item.typZneni;
    if (typeof edition !== 'string' || !EDITION_PATH.test(edition))
      return fail('history-shape');
    if (!edition.startsWith(`${a.act}/`)) return fail('wrong-act');
    if (typeof status !== 'string' || !STATUSES.has(status)) return fail('history-shape');
    versions.push({
      edition,
      status,
      from: optString(item.datumUcinnostiZneniOd),
      to: optString(item.datumUcinnostiZneniDo),
    });
  }
  if (versions.filter((v) => CURRENT.has(v.status)).length > 1)
    return fail('history-ambiguous');
  if (!versions.some((v) => v.edition === a.edition)) return fail('edition-not-in-history');
  return { ok: true, value: versions };
}

export interface Fragment {
  id: number;
  /** The ELI path inside the document: `''` for the document itself, `/norma/cast_7/par_88/odst_1`. */
  path: string;
  text: string;
  /** The service's own in-force flag for the fragment, when it states one. */
  effective?: boolean;
}

export interface FragmentPage {
  pages: number;
  fragments: Fragment[];
}

/** One page of fragments, every one of them proved to belong to the cited edition. */
export function readFragmentPage(body: unknown, a: EditionAddress): Read<FragmentPage> {
  if (!isRecord(body) || !Array.isArray(body.seznam)) return fail('page-shape');
  const pages = body.pocetStranek;
  if (typeof pages !== 'number' || !Number.isInteger(pages) || pages < 1) {
    return fail('page-shape');
  }
  if (pages > ESBIRKA_LIMITS.maxPages) return fail('too-many-pages');
  const prefix = `/eli/cz/sb/${a.year}/${a.number}/${a.date}/dokument`;
  const fragments: Fragment[] = [];
  for (const item of body.seznam) {
    if (!isRecord(item)) return fail('page-shape');
    const id = item.id;
    if (typeof id !== 'number' || !Number.isInteger(id)) return fail('page-shape');
    const eli = item.eli;
    if (typeof eli !== 'string' || !(eli === prefix || eli.startsWith(`${prefix}/`))) {
      return fail('wrong-document');
    }
    const own = item.staleUrl;
    if (
      typeof own !== 'string' ||
      !(
        own === a.edition ||
        (own.startsWith(`${a.edition}#`) && FRAGMENT_ANCHOR.test(own.slice(a.edition.length)))
      )
    ) {
      return fail('wrong-edition');
    }
    fragments.push({
      id,
      path: eli.slice(prefix.length),
      text: textOf(item.xhtml),
      effective: typeof item.jeUcinny === 'boolean' ? item.jeUcinny : undefined,
    });
  }
  return { ok: true, value: { pages, fragments } };
}

const ENTITIES: Record<string, string> = {
  nbsp: ' ',
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
};

/**
 * A fragment's words. Tags are removed — never interpreted — and the five XML entities, `&nbsp;`
 * and numeric references are decoded; anything else is left as written. Whitespace is collapsed,
 * and the space the service leaves before closing punctuation is removed so that a reader's
 * sentence and the evidence agree.
 */
export function textOf(xhtml: unknown): string {
  if (typeof xhtml !== 'string') return '';
  return xhtml
    .replace(/<[^>]*>/g, ' ')
    .replace(/&(#x[0-9a-fA-F]{1,6}|#[0-9]{1,7}|[a-zA-Z]{2,6});/g, (whole, ref: string) => {
      if (ref.startsWith('#')) {
        const code = ref[1] === 'x' ? parseInt(ref.slice(2), 16) : parseInt(ref.slice(1), 10);
        return code > 0 && code <= 0x10ffff && !(code >= 0xd800 && code <= 0xdfff)
          ? String.fromCodePoint(code)
          : whole;
      }
      return ENTITIES[ref] ?? whole;
    })
    .replace(/\s+/g, ' ')
    .replace(/ ([,.;:)])/g, '$1')
    .replace(/\( /g, '(')
    .trim()
    .normalize('NFC');
}

/* -------------------------------------------------------------------------- */
/* Selection                                                                   */
/* -------------------------------------------------------------------------- */

/** Every page, in page order, as one sequence — complete, consistent and without repeats. */
export function assemblePages(pages: FragmentPage[]): Read<Fragment[]> {
  if (pages.length === 0) return fail('missing-page');
  const expected = pages[0]!.pages;
  if (pages.length !== expected) return fail('missing-page');
  if (pages.some((p) => p.pages !== expected)) return fail('page-count-inconsistent');
  const all = pages.flatMap((p) => p.fragments);
  if (all.length > ESBIRKA_LIMITS.maxFragments) return fail('too-many-fragments');
  const seen = new Set<number>();
  for (const f of all) {
    if (seen.has(f.id)) return fail('duplicate-fragment');
    seen.add(f.id);
  }
  return { ok: true, value: all };
}

export interface Selection {
  /** Path-labelled text, in declared provision order and served fragment order. */
  evidence: string;
  /** The words alone, for anchor matching. */
  words: string;
  fragments: number;
}

/**
 * The declared provisions, each as the contiguous run of fragments under it, in served order.
 * A provision that is missing, split, or marked not in force is a failure, never a partial read.
 */
export function selectProvisions(
  fragments: Fragment[],
  selectors: readonly string[],
): Read<Selection> {
  if (selectors.length === 0) return fail('no-provisions-declared');
  const evidence: string[] = [];
  const words: string[] = [];
  let count = 0;
  for (const selector of selectors) {
    if (!SELECTOR.test(selector)) return fail('provision-selector');
    const indices: number[] = [];
    fragments.forEach((f, i) => {
      if (f.path.split('/').includes(selector)) indices.push(i);
    });
    if (indices.length === 0) return fail(`provision-missing:${selector}`);
    for (let k = 1; k < indices.length; k++) {
      if (indices[k] !== indices[k - 1]! + 1)
        return fail(`provision-not-contiguous:${selector}`);
    }
    const run = indices.map((i) => fragments[i]!);
    if (run.some((f) => f.effective === false))
      return fail(`provision-not-in-force:${selector}`);
    evidence.push(`#${selector}`, ...run.map((f) => `${f.path}\t${f.text}`));
    words.push(...run.map((f) => f.text));
    count += run.length;
  }
  return {
    ok: true,
    value: { evidence: evidence.join('\n'), words: words.join(' '), fragments: count },
  };
}

/* -------------------------------------------------------------------------- */
/* The observation                                                             */
/* -------------------------------------------------------------------------- */

export interface StatuteReading {
  detail: unknown;
  history: unknown;
  pages: unknown[];
}

/**
 * The currency of a fixed edition: which version is current and of what kind, and which are listed
 * as future — with the date each takes effect, or `?` where the service lists none.
 */
export function currencyOf(pinned: EditionAddress, versions: ListedVersion[]): string {
  const current = versions.find((v) => CURRENT.has(v.status));
  const own = versions.find((v) => v.edition === pinned.edition)!;
  const future = versions.filter((v) => v.status === 'BUDOUCI');
  return [
    `edition=${pinned.edition}`,
    `edition-status=${own.status}`,
    `current=${current ? `${current.edition}@${current.status}` : 'none'}`,
    ...future.map((v) => `future=${v.edition}@${v.from ?? '?'}`),
  ].join('\n');
}

/**
 * The stored record for one statute observation, from responses that have already been fetched
 * and parsed. Every failure is explicit and carries no fingerprint, so none of them can renew a
 * lease or be accepted as evidence.
 */
export function readStatute(
  policy: MonitoringPolicy,
  requestedUrl: string,
  reading: StatuteReading,
  observedAt: string,
): Observation {
  const scope = policy.evidenceScope;
  const base: Observation = {
    sourceId: policy.sourceId,
    requestedUrl,
    observedAt,
    outcome: 'extraction-failed',
    contentType: 'application/json',
    scopeIdentity: scopeIdentity(scope),
  };
  const failed = (outcome: ObservationOutcome, diagnostic: string): Observation => ({
    ...base,
    outcome,
    diagnostic: `esbirka:${diagnostic}`,
  });

  const address = parseEditionAddress(requestedUrl);
  if (!address) return failed('extraction-failed', 'unsupported-address');

  const detail = readDetail(reading.detail, address);
  if (!detail.ok) return failed('extraction-failed', detail.reason);
  const history = readHistory(reading.history, address);
  if (!history.ok) return failed('extraction-failed', history.reason);
  const listed = history.value.find((v) => v.edition === address.edition)!;
  if (listed.status !== detail.value.status)
    return failed('extraction-failed', 'status-inconsistent');

  /* Text that has not taken effect, or never did, is never presented as operative. */
  if (!READABLE.has(detail.value.status)) {
    const reason = PROSPECTIVE.has(detail.value.status)
      ? 'prospective-edition'
      : `edition-without-effect:${detail.value.status}`;
    return { ...failed('evidence-scope-missing', reason), scopeOutcome: 'anchor-missing' };
  }

  const pages: FragmentPage[] = [];
  for (const body of reading.pages) {
    const page = readFragmentPage(body, address);
    if (!page.ok) return failed('extraction-failed', page.reason);
    pages.push(page.value);
  }
  const all = assemblePages(pages);
  if (!all.ok) return failed('extraction-failed', all.reason);

  const selected = selectProvisions(all.value, scope?.provisions ?? []);
  if (!selected.ok) {
    const missing = selected.reason.startsWith('provision-missing');
    const notInForce = selected.reason.startsWith('provision-not-in-force');
    if (missing || notInForce) {
      return {
        ...failed('evidence-scope-missing', selected.reason),
        scopeOutcome: missing ? 'scope-missing' : 'anchor-missing',
      };
    }
    return failed('extraction-failed', selected.reason);
  }

  const signals = { textLength: selected.value.words.length, headingCount: 0, linkCount: 0 };
  const scoped = resolveScope(selected.value.words, signals, scope);
  if (scoped.outcome !== 'scope-found') {
    return {
      ...failed('evidence-scope-missing', `${scoped.outcome}:anchor`),
      scopeOutcome: scoped.outcome,
      signals,
    };
  }

  const version = STATUTE_FRAGMENTS_VERSION;
  const currency = currencyOf(address, history.value);
  const future = history.value.filter((v) => v.status === 'BUDOUCI').length;
  const current = history.value.find((v) => CURRENT.has(v.status))?.edition ?? 'none';
  return {
    ...base,
    outcome: 'content-observed',
    status: 200,
    signals,
    scopeOutcome: 'scope-found',
    fingerprint: fingerprint(`${address.edition}\n${selected.value.evidence}`, version),
    normalizerVersion: version,
    currencyDigest: fingerprint(currency, version),
    currencyEffects: future,
    diagnostic: `esbirka:edition=${address.date};status=${detail.value.status};current=${current.split('/').pop()};future=${future};fragments=${selected.value.fragments}`,
  };
}
