import { createHash } from 'node:crypto';
import type { ObservationSignals } from './types';
import {
  DEFAULT_SCOPE_MODE,
  SCOPE_MODES,
  scopeIdentity,
  type EvidenceScope,
  type ScopeMode,
  type ScopeOutcome,
} from './surface';

/**
 * Turning a fetched document into comparable evidence.
 *
 * ---------------------------------------------------------------------------
 * THE TEMPTATION THIS RESISTS
 * ---------------------------------------------------------------------------
 * The obvious way to stop false positives is to strip anything that looks dynamic: dates,
 * numbers, session tokens, anything in a banner. It works, in the sense that the monitor stops
 * crying wolf. It also removes the ability to detect the changes the system exists for. An age
 * limit is a number. A closing date is a date. A stripped-out "dynamic" region is exactly where
 * a recruitment requirement lives.
 *
 * So the rule here is narrow and stated: remove what is NOT THE DOCUMENT — scripts, styles,
 * markup structure, whitespace, comments — and remove nothing on the grounds that it changes
 * often. A false positive costs an editor two minutes. A false negative costs the platform the
 * thing it claims to be.
 *
 * The one deliberate exception is `<noscript>` and inline `<svg>`, which are markup furniture
 * rather than editorial text, and are removed with the same justification as `<script>`.
 *
 * ---------------------------------------------------------------------------
 * THE VERSION IS PART OF THE HASH, ON PURPOSE
 * ---------------------------------------------------------------------------
 * Changing anything in this file changes every fingerprint it has ever produced. If the version
 * were not folded into the hash, a normalizer improvement would look like every monitored
 * source changing on the same night — the single loudest possible false alarm.
 *
 * Instead the version is part of the fingerprint AND part of comparability: observations made
 * under different normalizer versions are INCOMPARABLE, not different. A version bump produces
 * silence and a rebaseline, which is the honest result.
 */

/**
 * Bump on any change to normalization. The date-ordinal form makes an accidental reuse of an
 * old version obvious in a diff.
 */
export const NORMALIZER_VERSION = 'html-text-2';

/** Media types this normalizer understands. */
export const NORMALIZABLE_TYPES = ['text/html', 'application/xhtml+xml', 'text/plain'] as const;

const REMOVED_ELEMENTS = ['script', 'style', 'noscript', 'svg', 'template'];

/** Strip one element and everything inside it, case-insensitively. */
function stripElement(html: string, tag: string): string {
  const pattern = new RegExp(`<${tag}\\b[^>]*>[\\s\\S]*?<\\/${tag}\\s*>`, 'gi');
  let previous: string;
  let current = html;
  /*
   * Repeated until stable. One pass is not enough for nested same-tag elements (an <svg>
   * inside an <svg>), and a non-greedy single pass would leave the outer one's tail behind as
   * stray text.
   */
  do {
    previous = current;
    current = current.replace(pattern, ' ');
  } while (current !== previous);
  /* Self-closing and unterminated forms, which appear in real-world HTML. */
  return current.replace(new RegExp(`<${tag}\\b[^>]*\\/?>`, 'gi'), ' ');
}

/**
 * Named entities, decoded so that a TEMPLATING change is not read as a content change.
 *
 * This is not cosmetic in this corpus. Official names are full of accented characters —
 * Síochána, České republiky, Politihøgskolen, Rendőrség — and publishers move between serving
 * them as UTF-8 and serving them as `&iacute;` when they change CMS. Without this table, that
 * migration reports every affected page as changed on the same night, which is exactly the
 * false alarm that gets a monitor switched off.
 *
 * The HTML 4 Latin-1, symbol and special sets, plus the five XML entities. Numeric references
 * are handled separately below. Anything unrecognised is left exactly as written rather than
 * guessed at: an undecoded entity compares consistently with itself, and a wrong guess does
 * not.
 */
const ENTITIES: Record<string, string> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  AElig: '\u00C6',
  Aacute: '\u00C1',
  Acirc: '\u00C2',
  Agrave: '\u00C0',
  Aring: '\u00C5',
  Atilde: '\u00C3',
  Auml: '\u00C4',
  Ccedil: '\u00C7',
  Dagger: '\u2021',
  ETH: '\u00D0',
  Eacute: '\u00C9',
  Ecirc: '\u00CA',
  Egrave: '\u00C8',
  Euml: '\u00CB',
  Iacute: '\u00CD',
  Icirc: '\u00CE',
  Igrave: '\u00CC',
  Iuml: '\u00CF',
  Ntilde: '\u00D1',
  OElig: '\u0152',
  Oacute: '\u00D3',
  Ocirc: '\u00D4',
  Ograve: '\u00D2',
  Oslash: '\u00D8',
  Otilde: '\u00D5',
  Ouml: '\u00D6',
  Prime: '\u2033',
  Scaron: '\u0160',
  THORN: '\u00DE',
  Uacute: '\u00DA',
  Ucirc: '\u00DB',
  Ugrave: '\u00D9',
  Uuml: '\u00DC',
  Yacute: '\u00DD',
  Yuml: '\u0178',
  aacute: '\u00E1',
  acirc: '\u00E2',
  acute: '\u00B4',
  aelig: '\u00E6',
  agrave: '\u00E0',
  aring: '\u00E5',
  atilde: '\u00E3',
  auml: '\u00E4',
  bdquo: '\u201E',
  brvbar: '\u00A6',
  bull: '\u2022',
  ccedil: '\u00E7',
  cedil: '\u00B8',
  cent: '\u00A2',
  circ: '\u02C6',
  copy: '\u00A9',
  curren: '\u00A4',
  dagger: '\u2020',
  darr: '\u2193',
  deg: '\u00B0',
  divide: '\u00F7',
  eacute: '\u00E9',
  ecirc: '\u00EA',
  egrave: '\u00E8',
  emsp: ' ',
  ensp: ' ',
  eth: '\u00F0',
  euml: '\u00EB',
  euro: '\u20AC',
  fnof: '\u0192',
  frac12: '\u00BD',
  frac14: '\u00BC',
  frac34: '\u00BE',
  frasl: '\u2044',
  ge: '\u2265',
  harr: '\u2194',
  hellip: '\u2026',
  iacute: '\u00ED',
  icirc: '\u00EE',
  iexcl: '\u00A1',
  igrave: '\u00EC',
  iquest: '\u00BF',
  iuml: '\u00EF',
  laquo: '\u00AB',
  larr: '\u2190',
  ldquo: '\u201C',
  le: '\u2264',
  lowast: '\u2217',
  lrm: ' ',
  lsaquo: '\u2039',
  lsquo: '\u2018',
  macr: '\u00AF',
  mdash: '\u2014',
  micro: '\u00B5',
  middot: '\u00B7',
  minus: '\u2212',
  nbsp: ' ',
  ndash: '\u2013',
  ne: '\u2260',
  not: '\u00AC',
  ntilde: '\u00F1',
  oacute: '\u00F3',
  ocirc: '\u00F4',
  oelig: '\u0153',
  ograve: '\u00F2',
  oline: '\u203E',
  ordf: '\u00AA',
  ordm: '\u00BA',
  oslash: '\u00F8',
  otilde: '\u00F5',
  ouml: '\u00F6',
  para: '\u00B6',
  permil: '\u2030',
  plusmn: '\u00B1',
  pound: '\u00A3',
  prime: '\u2032',
  raquo: '\u00BB',
  rarr: '\u2192',
  rdquo: '\u201D',
  reg: '\u00AE',
  rlm: ' ',
  rsaquo: '\u203A',
  rsquo: '\u2019',
  sbquo: '\u201A',
  scaron: '\u0161',
  sect: '\u00A7',
  shy: '\u00AD',
  sup1: '\u00B9',
  sup2: '\u00B2',
  sup3: '\u00B3',
  szlig: '\u00DF',
  thinsp: ' ',
  thorn: '\u00FE',
  tilde: '\u02DC',
  times: '\u00D7',
  trade: '\u2122',
  uacute: '\u00FA',
  uarr: '\u2191',
  ucirc: '\u00FB',
  ugrave: '\u00F9',
  uml: '\u00A8',
  uuml: '\u00FC',
  yacute: '\u00FD',
  yen: '\u00A5',
  yuml: '\u00FF',
  zwj: ' ',
  zwnj: ' ',
};

function decodeEntities(text: string): string {
  return text.replace(/&(#x?[0-9a-f]+|[a-z][a-z0-9]*);/gi, (whole, body: string) => {
    /*
     * Case matters for named entities and not for numeric ones: `&Eacute;` and `&eacute;` are
     * different letters, while `&#XE9;` and `&#xe9;` are the same character. So the named
     * lookup is tried verbatim first, and only the numeric forms are lower-cased.
     */
    if (ENTITIES[body] !== undefined) return ENTITIES[body];
    const key = body.toLowerCase();
    if (!key.startsWith('#') && ENTITIES[key] !== undefined) return ENTITIES[key];
    if (key.startsWith('#x')) {
      const code = Number.parseInt(key.slice(2), 16);
      return Number.isFinite(code) && code > 0 && code < 0x110000
        ? String.fromCodePoint(code)
        : whole;
    }
    if (key.startsWith('#')) {
      const code = Number.parseInt(key.slice(1), 10);
      return Number.isFinite(code) && code > 0 && code < 0x110000
        ? String.fromCodePoint(code)
        : whole;
    }
    return whole;
  });
}

/**
 * The editorial region of a document.
 *
 * `<main>` when the publisher marks one, `<body>` otherwise. Preferring `<main>` is the only
 * boilerplate rule in this file, and it is a rule about SEMANTICS rather than about volatility:
 * a publisher who marks their main content has told us which part is the document.
 *
 * `body` skips the `<main>` preference. It exists for publishers who mark a `<main>` and then
 * stream its contents in with JavaScript, leaving the server response with an empty region and
 * the evidence in the surrounding document. See src/monitoring/surface.ts for the five sources
 * that forced the distinction and for why the mode list stops at two.
 */
function editorialRegion(html: string, mode: ScopeMode = DEFAULT_SCOPE_MODE): string {
  if (mode === 'document') {
    const main = /<main\b[^>]*>([\s\S]*?)<\/main\s*>/i.exec(html);
    if (main) return main[1]!;
  }
  const body = /<body\b[^>]*>([\s\S]*?)<\/body\s*>/i.exec(html);
  if (body) return body[1]!;
  return html;
}

export interface NormalizedDocument {
  text: string;
  signals: ObservationSignals;
}

/** Document title, bounded. Read before the region is narrowed, since `<title>` is in `<head>`. */
function documentTitle(html: string): string | undefined {
  const match = /<title\b[^>]*>([\s\S]*?)<\/title\s*>/i.exec(html);
  if (!match) return undefined;
  const title = decodeEntities(match[1]!.replace(/<[^>]*>/g, ' '))
    .replace(/\s+/g, ' ')
    .trim();
  return title === '' ? undefined : title.slice(0, 200);
}

/** HTML (or plain text) to comparable text, plus the bounded signals that explain a change. */
export function normalizeHtml(
  raw: string,
  mode: ScopeMode = DEFAULT_SCOPE_MODE,
): NormalizedDocument {
  const title = documentTitle(raw);

  let working = raw.replace(/<!--[\s\S]*?-->/g, ' ');
  for (const tag of REMOVED_ELEMENTS) working = stripElement(working, tag);

  working = editorialRegion(working, mode);

  const headingCount = (working.match(/<h[1-6]\b/gi) ?? []).length;
  const linkCount = (working.match(/<a\b[^>]*\shref=/gi) ?? []).length;

  const text = decodeEntities(working.replace(/<[^>]*>/g, ' '))
    /*
     * Invisible formatting is not content, and this is the ONE addition to the strip list that
     * is safe on its own terms rather than because it is convenient.
     *
     *   U+00AD soft hyphen   — a hint telling the browser where a word may break
     *   U+200B zero-width space, U+2060 word joiner — line-breaking hints
     *   U+FEFF byte order mark — encoding furniture
     *
     * None of them can express a requirement, an age, a date or a qualification, so removing
     * them cannot hide a real change — which is the test every rule in this file has to pass.
     * They are here because a live run found five soft hyphens in the middle of German
     * compounds on a Berlin recruitment page, inserted by the CMS for hyphenation.
     *
     * NOTE what this does NOT do: it does not strip the visible hyphen. "2-jährige" and
     * "2 jährige" remain different documents.
     */
    .replace(/[\u00AD\u200B\u2060\uFEFF]/g, '')
    /*
     * Whitespace is transport, not content. A publisher reindenting their template is not a
     * changed requirement, and this is the only other kind of difference this file is willing
     * to declare meaningless.
     */
    .replace(/\s+/g, ' ')
    .trim();

  return { text, signals: { textLength: text.length, headingCount, linkCount, title } };
}

/**
 * The fingerprint.
 *
 * The version is hashed FIRST so that two normalizers can never collide on the same digest even
 * if they happen to produce identical text for one document.
 */
export function fingerprint(normalizedText: string, version = NORMALIZER_VERSION): string {
  return createHash('sha256').update(version).update('\n').update(normalizedText).digest('hex');
}

/** Whether this media type can be fingerprinted by this normalizer. */
export function isNormalizable(contentType: string | undefined): boolean {
  if (!contentType) return false;
  const media = contentType.split(';')[0]!.trim().toLowerCase();
  return (NORMALIZABLE_TYPES as readonly string[]).includes(media);
}

/* -------------------------------------------------------------------------- */
/* Scoped evidence                                                             */
/* -------------------------------------------------------------------------- */

/**
 * The smallest normalized region this system will accept as evidence.
 *
 * Zero, and only zero. It is tempting to set a floor of a few dozen characters on the grounds
 * that no official document is one word long, but a floor is a guess about other people's
 * pages, and a guess that is too high turns a real short document into a permanent alert. Zero
 * is not a guess: an empty region is not a short document, it is a failed extraction. Anything
 * beyond that is what `anchors` are for, and an anchor is an author's statement about a
 * specific page rather than a rule invented for all of them.
 */
const EMPTY = 0;

export interface ScopedEvidence {
  outcome: ScopeOutcome;
  /** The normalized evidence. Empty unless the outcome is `scope-found`. */
  text: string;
  signals: ObservationSignals;
  /** Bounded diagnostics. Counts and names, never extracted text. */
  diagnostics: {
    mode: string;
    scopeIdentity: string;
    evidenceLength: number;
    anchorsDeclared: number;
    anchorsFound: number;
    /** Anchors that occur more than once. Reported, never fatal: present twice is present. */
    anchorsDuplicated: number;
    /** The first missing anchor, for an editor. An author's own string, never publisher text. */
    missingAnchor?: string;
  };
}

/** Unicode NFC, so an anchor and a page that disagree only on composition still match. */
function nfc(value: string): string {
  return value.normalize('NFC');
}

/**
 * Extract and check the declared evidence region.
 *
 * Anchors are compared against the NORMALIZED TEXT, never the markup, which is what stops one
 * matching inside a script, a stylesheet, a meta tag or an attribute: normalization removed all
 * of those before this function sees the string. Matching is case-sensitive on NFC — see
 * `EvidenceScope.anchors` for why a multilingual corpus prefers an exact comparison to a
 * locale-dependent convenience.
 */
export function normalizeScoped(raw: string, scope?: EvidenceScope): ScopedEvidence {
  const mode = scope?.mode ?? DEFAULT_SCOPE_MODE;
  if (!(SCOPE_MODES as readonly string[]).includes(mode)) return unsupportedScope(scope);
  /* `provision` is read from structured XML by the provision model, never from an HTML region. */
  if (mode === 'provision') return unsupportedScope(scope);
  /* `statute-fragments` is read from e-Sbírka's document service (Wave 159), never from HTML. */
  if (mode === 'statute-fragments') return unsupportedScope(scope);
  const document = normalizeHtml(raw, mode);
  return resolveScope(document.text, document.signals, scope);
}

/** The outcome for a declared mode this build does not know. Data can be newer than code. */
export function unsupportedScope(scope?: EvidenceScope): ScopedEvidence {
  const mode = scope?.mode ?? DEFAULT_SCOPE_MODE;
  const identity = scopeIdentity(scope);
  const empty: ObservationSignals = { textLength: 0, headingCount: 0, linkCount: 0 };
  return {
    outcome: 'unsupported-scope',
    text: '',
    signals: empty,
    diagnostics: {
      mode: String(mode),
      scopeIdentity: identity,
      evidenceLength: 0,
      anchorsDeclared: scope?.anchors?.length ?? 0,
      anchorsFound: 0,
      anchorsDuplicated: 0,
    },
  };
}

/**
 * Check an already-normalized region against a declared scope.
 *
 * Shared by every format: the HTML normalizer and the PDF normalizer each produce text, and the
 * same two rules then apply to both — an empty region is not a short document, and every declared
 * anchor must be present. A PDF that extracted perfectly and lacks an anchor is `anchor-missing`,
 * exactly as an HTML page would be: extraction proves the bytes held text, not that the text is
 * the provision.
 */
export function resolveScope(
  text: string,
  signals: ObservationSignals,
  scope?: EvidenceScope,
): ScopedEvidence {
  const mode = scope?.mode ?? DEFAULT_SCOPE_MODE;
  const identity = scopeIdentity(scope);
  const document = { text, signals };
  const declared = scope?.anchors ?? [];

  const base = {
    mode,
    scopeIdentity: identity,
    evidenceLength: text.length,
    anchorsDeclared: declared.length,
  };

  if (text.length === EMPTY) {
    /*
     * The politiet.no case. A publisher marked a region and streamed its contents in later, so
     * the response carries an empty one. Before this branch existed the empty string was
     * fingerprinted like any other document, and five sources shared the hash of nothing.
     */
    return {
      outcome: 'scope-missing',
      text: '',
      signals: { ...document.signals, textLength: 0 },
      diagnostics: { ...base, anchorsFound: 0, anchorsDuplicated: 0 },
    };
  }

  const haystack = nfc(text);
  let found = 0;
  let duplicated = 0;
  let missing: string | undefined;
  for (const anchor of declared) {
    const needle = nfc(anchor);
    const first = haystack.indexOf(needle);
    if (first === -1) {
      if (missing === undefined) missing = anchor;
      continue;
    }
    found += 1;
    if (haystack.indexOf(needle, first + needle.length) !== -1) duplicated += 1;
  }

  if (found !== declared.length) {
    return {
      outcome: 'anchor-missing',
      text: '',
      signals: document.signals,
      diagnostics: {
        ...base,
        anchorsFound: found,
        anchorsDuplicated: duplicated,
        missingAnchor: missing,
      },
    };
  }

  return {
    outcome: 'scope-found',
    text,
    signals: document.signals,
    diagnostics: { ...base, anchorsFound: found, anchorsDuplicated: duplicated },
  };
}
