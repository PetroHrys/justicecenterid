import { createHash } from 'node:crypto';

/**
 * The provision model: one cited provision read from its publisher's structured XML.
 *
 * ---------------------------------------------------------------------------
 * WHAT THIS IS
 * ---------------------------------------------------------------------------
 * A reader for CLML, the XML in which the United Kingdom's legislation is published, applied to a
 * document because a source declared an evidence scope in `provision` mode and the document's root
 * is `Legislation` in the CLML namespace. Never because of a host name: nothing here knows which
 * site served the bytes. The decision, the measurements and the rejected alternatives are in
 * docs/research/wave-133-legislation-evidence-model.md.
 *
 * It separates two things the HTML page runs together:
 *
 *   EVIDENCE  the provision's text, its extent, its in-force status and the document's edition —
 *             what the citation supports. Fingerprinted together under CLML_MODEL_VERSION.
 *   CURRENCY  the effects the publisher has recorded against the provision but not yet applied —
 *             a warning that the evidence is about to change. A digest of its own, compared on
 *             its own, never folded into the evidence and never dropped.
 *
 * ---------------------------------------------------------------------------
 * WHY A HAND-WRITTEN PARSER
 * ---------------------------------------------------------------------------
 * The input is untrusted and the subset needed is small: elements, attributes, text, CDATA,
 * comments, and the XML declaration. A DOCTYPE or an entity declaration is refused outright, so no
 * entity is ever expanded and nothing is ever fetched — the billion-laughs and external-entity
 * classes cannot occur. Only the five predefined entities and numeric character references are
 * decoded. The parser is iterative, with a depth cap, an element budget and an attribute cap, so
 * hostile nesting or size ends in a named failure rather than a stack overflow. No dependency was
 * added for it.
 *
 * Pure: no I/O, no clock. Server-only by construction — nothing the site renders imports it.
 */

export const CLML_NAMESPACE = 'http://www.legislation.gov.uk/namespaces/legislation';

/** The media types a provision document may be served as. */
export const CLML_MEDIA_TYPES = ['application/xml', 'text/xml'] as const;

/** The model's version. In the normalizer version, so a model change is incomparable, not changed. */
export const CLML_MODEL_VERSION = 'clml-provision-1';

export const CLML_LIMITS = {
  /** Elements in one document. The largest provision document in the corpus has under 5,000. */
  maxElements: 200_000,
  maxDepth: 256,
  maxAttributes: 64,
  /** Unapplied effects in one document. Exceeding it is reported, never truncated. */
  maxEffects: 5_000,
} as const;

/** How reading a provision document can fail. Every one is explicit; none carries a fingerprint. */
export const CLML_FAILURES = [
  'malformed',
  'doctype',
  'too-deep',
  'too-many-elements',
  'too-many-attributes',
  'not-clml',
  'effects-limit',
] as const;
export type ClmlFailure = (typeof CLML_FAILURES)[number];

export interface XmlElement {
  name: string;
  attrs: Readonly<Record<string, string>>;
  children: (XmlElement | string)[];
}

/* -------------------------------------------------------------------------- */
/* The parser                                                                  */
/* -------------------------------------------------------------------------- */

const PREDEFINED: Readonly<Record<string, string>> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
};

/**
 * Decode references in text or an attribute value.
 *
 * A bare `&`, an unknown named entity, or a character reference outside Unicode is malformed. No
 * other entity exists here: a document cannot declare one, because any declaration is refused.
 */
function decode(value: string): string | undefined {
  if (!value.includes('&')) return value;
  if (/&(?!#x[0-9a-fA-F]+;|#[0-9]+;|[A-Za-z][A-Za-z0-9]*;)/.test(value)) return undefined;
  let failed = false;
  const out = value.replace(
    /&(#x[0-9a-fA-F]+|#[0-9]+|[A-Za-z][A-Za-z0-9]*);/g,
    (_m, ref: string) => {
      if (ref.startsWith('#')) {
        const code = ref.startsWith('#x')
          ? parseInt(ref.slice(2), 16)
          : parseInt(ref.slice(1), 10);
        if (!(code > 0 && code <= 0x10ffff) || (code >= 0xd800 && code <= 0xdfff)) {
          failed = true;
          return '';
        }
        return String.fromCodePoint(code);
      }
      const known = PREDEFINED[ref];
      if (known === undefined) failed = true;
      return known ?? '';
    },
  );
  return failed ? undefined : out;
}

const NAME = /^[A-Za-z_][\w.:-]*$/;

/**
 * Parse an XML document into a small tree, within CLML_LIMITS.
 *
 * Returns the root element, or the reason it could not. Never throws.
 */
export function parseXml(
  raw: string,
): { ok: true; root: XmlElement } | { ok: false; failure: ClmlFailure } {
  const stack: XmlElement[] = [];
  let root: XmlElement | undefined;
  let elements = 0;
  let i = 0;
  const n = raw.length;

  const fail = (failure: ClmlFailure) => ({ ok: false as const, failure });

  while (i < n) {
    const lt = raw.indexOf('<', i);
    const textEnd = lt === -1 ? n : lt;
    if (textEnd > i) {
      const text = raw.slice(i, textEnd);
      if (stack.length === 0) {
        if (text.trim().length > 0) return fail('malformed');
      } else {
        const decoded = decode(text);
        if (decoded === undefined) return fail('malformed');
        stack[stack.length - 1]!.children.push(decoded);
      }
    }
    if (lt === -1) break;
    i = lt;

    if (raw.startsWith('<!--', i)) {
      const end = raw.indexOf('-->', i + 4);
      if (end === -1) return fail('malformed');
      i = end + 3;
      continue;
    }
    if (raw.startsWith('<![CDATA[', i)) {
      const end = raw.indexOf(']]>', i + 9);
      if (end === -1 || stack.length === 0) return fail('malformed');
      stack[stack.length - 1]!.children.push(raw.slice(i + 9, end));
      i = end + 3;
      continue;
    }
    if (raw.startsWith('<!', i)) {
      /* DOCTYPE, ENTITY, ELEMENT, ATTLIST, NOTATION: none is honoured, all are refused. */
      return fail('doctype');
    }
    if (raw.startsWith('<?', i)) {
      /* The XML declaration, or a processing instruction. Neither has any effect here. */
      const end = raw.indexOf('?>', i + 2);
      if (end === -1) return fail('malformed');
      i = end + 2;
      continue;
    }
    if (raw.startsWith('</', i)) {
      const end = raw.indexOf('>', i + 2);
      if (end === -1) return fail('malformed');
      const name = raw.slice(i + 2, end).trim();
      const open = stack.pop();
      if (!open || open.name !== name) return fail('malformed');
      i = end + 1;
      continue;
    }

    /* A start tag. Attribute values may contain '>', so scan quote-aware. */
    let j = i + 1;
    let quote: string | undefined;
    while (j < n) {
      const c = raw[j]!;
      if (quote) {
        if (c === quote) quote = undefined;
      } else if (c === '"' || c === "'") {
        quote = c;
      } else if (c === '>') {
        break;
      }
      j += 1;
    }
    if (j >= n) return fail('malformed');
    let inner = raw.slice(i + 1, j);
    const selfClosing = inner.endsWith('/');
    if (selfClosing) inner = inner.slice(0, -1);
    const nameMatch = /^[^\s/>]+/.exec(inner);
    if (!nameMatch || !NAME.test(nameMatch[0])) return fail('malformed');
    const name = nameMatch[0];

    const attrs: Record<string, string> = {};
    const attrText = inner.slice(name.length);
    const attrPattern = /\s+([A-Za-z_][\w.:-]*)\s*=\s*("([^"]*)"|'([^']*)')/g;
    let consumed = 0;
    let count = 0;
    for (const m of attrText.matchAll(attrPattern)) {
      if (m.index !== consumed) return fail('malformed');
      consumed = m.index + m[0].length;
      count += 1;
      if (count > CLML_LIMITS.maxAttributes) return fail('too-many-attributes');
      const value = decode(m[3] ?? m[4] ?? '');
      if (value === undefined || m[1]! in attrs) return fail('malformed');
      attrs[m[1]!] = value;
    }
    if (attrText.slice(consumed).trim().length > 0) return fail('malformed');

    elements += 1;
    if (elements > CLML_LIMITS.maxElements) return fail('too-many-elements');
    const element: XmlElement = { name, attrs, children: [] };
    if (stack.length === 0) {
      if (root) return fail('malformed');
      root = element;
    } else {
      stack[stack.length - 1]!.children.push(element);
    }
    if (!selfClosing) {
      stack.push(element);
      if (stack.length > CLML_LIMITS.maxDepth) return fail('too-deep');
    }
    i = j + 1;
  }

  if (stack.length > 0 || !root) return fail('malformed');
  return { ok: true, root };
}

/* -------------------------------------------------------------------------- */
/* Reading the provision                                                       */
/* -------------------------------------------------------------------------- */

function localName(name: string): string {
  const colon = name.indexOf(':');
  return colon === -1 ? name : name.slice(colon + 1);
}

function isClmlRoot(root: XmlElement): boolean {
  if (localName(root.name) !== 'Legislation') return false;
  const prefix = root.name.includes(':')
    ? root.name.slice(0, root.name.indexOf(':'))
    : undefined;
  const declared = prefix ? root.attrs[`xmlns:${prefix}`] : root.attrs.xmlns;
  return declared === CLML_NAMESPACE;
}

/** Elements whose text is not the provision's: references to annotations and footnotes. */
const SKIPPED = new Set([
  'CommentaryRef',
  'FootnoteRef',
  'MarginNoteRef',
  'Commentary',
  'Footnote',
]);

/**
 * Elements that run inside a sentence. Every other element is a block, and gets a space at each
 * boundary so a heading and its first sentence do not run together. The list is closed and short;
 * an element not on it is treated as a block, which can only add whitespace, never join words.
 */
const INLINE = new Set([
  'Emphasis',
  'Strong',
  'Underline',
  'SmallCaps',
  'Superior',
  'Inferior',
  'Citation',
  'CitationSubRef',
  'Substitution',
  'Addition',
  'Repeal',
  'Term',
  'Definition',
  'Abbreviation',
  'Acronym',
  'Span',
  'Character',
]);

function textOf(element: XmlElement, out: string[]): void {
  const local = localName(element.name);
  if (SKIPPED.has(local)) return;
  const block = !INLINE.has(local);
  if (block) out.push(' ');
  for (const child of element.children) {
    if (typeof child === 'string') out.push(child);
    else textOf(child, out);
  }
  if (block) out.push(' ');
}

function normalizeText(parts: string[]): string {
  return parts
    .join('')
    .normalize('NFC')
    .replace(/[­​⁠﻿]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/** The identity a CLML DocumentURI and a citation URL share: host and path, scheme ignored. */
function documentIdentity(url: string): string | undefined {
  try {
    const parsed = new URL(url);
    return `${parsed.host.toLowerCase()}${parsed.pathname.replace(/\/+$/, '')}`;
  } catch {
    return undefined;
  }
}

interface Located {
  element: XmlElement;
  /** Root first, the element last. */
  path: XmlElement[];
}

function locate(root: XmlElement, identity: string): Located | undefined {
  const stack: { element: XmlElement; path: XmlElement[] }[] = [
    { element: root, path: [root] },
  ];
  while (stack.length > 0) {
    const { element, path } = stack.pop()!;
    const uri = element.attrs.DocumentURI;
    if (
      uri &&
      localName(element.name) !== 'Legislation' &&
      documentIdentity(uri) === identity
    ) {
      const local = localName(element.name);
      /* The provision itself, never a container that happens to share its address. */
      if (local !== 'Body' && local !== 'Primary' && local !== 'Secondary') {
        return { element, path };
      }
    }
    for (let k = element.children.length - 1; k >= 0; k -= 1) {
      const child = element.children[k]!;
      if (typeof child !== 'string') stack.push({ element: child, path: [...path, child] });
    }
  }
  return undefined;
}

function findAll(root: XmlElement, local: string, limit: number): XmlElement[] | undefined {
  const found: XmlElement[] = [];
  const stack: XmlElement[] = [root];
  while (stack.length > 0) {
    const element = stack.pop()!;
    if (localName(element.name) === local) {
      found.push(element);
      if (found.length > limit) return undefined;
    }
    for (const child of element.children) if (typeof child !== 'string') stack.push(child);
  }
  return found;
}

/* -------------------------------------------------------------------------- */
/* Which effects concern the provision                                         */
/* -------------------------------------------------------------------------- */

/** How CLML's effect lists abbreviate each provision type, singular and plural. */
const PROVISION_ABBREVIATIONS: Readonly<Record<string, readonly [string, string]>> = {
  section: ['s.', 'ss.'],
  article: ['art.', 'arts.'],
  regulation: ['reg.', 'regs.'],
  rule: ['r.', 'rr.'],
};

export interface ProvisionLabel {
  kind: keyof typeof PROVISION_ABBREVIATIONS;
  number: string;
}

/** The provision a citation names, from its last two path segments, or undefined. */
export function provisionLabel(citationUrl: string): ProvisionLabel | undefined {
  let segments: string[];
  try {
    segments = new URL(citationUrl).pathname.split('/').filter(Boolean);
  } catch {
    return undefined;
  }
  const number = segments.at(-1);
  const kind = segments.at(-2);
  if (!number || !kind || !(kind in PROVISION_ABBREVIATIONS)) return undefined;
  if (!/^[0-9]+[A-Z]*$/.test(number)) return undefined;
  return { kind: kind as ProvisionLabel['kind'], number };
}

const ROMAN: Readonly<Record<string, number>> = { I: 1, V: 5, X: 10, L: 50, C: 100 };

function partNumber(value: string): string | undefined {
  const match = /^\s*Part\s+([0-9]+[A-Z]*|[IVXLC]+)\b/.exec(value);
  if (!match) return undefined;
  const raw = match[1]!;
  if (/^[0-9]/.test(raw)) return raw;
  let total = 0;
  for (let k = 0; k < raw.length; k += 1) {
    const current = ROMAN[raw[k]!]!;
    const next = ROMAN[raw[k + 1] ?? ''] ?? 0;
    total += current < next ? -current : current;
  }
  return String(total);
}

function numberValue(value: string): number | undefined {
  return /^[0-9]+$/.test(value) ? Number(value) : undefined;
}

export type EffectRelevance = 'provision' | 'container' | 'other' | 'unclassified';

/**
 * Whether an unapplied effect concerns the cited provision.
 *
 * "s. 24(1)(b)" concerns s 24; "s. 24A" does not. A range "ss. 23-25" concerns s 24. "Pt. 3"
 * concerns it when s 24 sits in Part 3, and an effect on the whole Act concerns every provision.
 * Anything that cannot be classified is `unclassified`, and is treated as concerning it: an
 * ambiguity resolves toward a person looking, never toward silence.
 */
export function effectRelevance(
  affectedProvisions: string | undefined,
  label: ProvisionLabel | undefined,
  containingPart: string | undefined,
): EffectRelevance {
  if (!label) return 'unclassified';
  const value = (affectedProvisions ?? '').trim();
  if (value === '' || /^(?:the\s+)?(?:whole\s+)?Act$/i.test(value)) return 'container';
  const [single, plural] = PROVISION_ABBREVIATIONS[label.kind]!;
  const target = numberValue(label.number);

  /*
   * Split a list into references. "and" separates two references only when a reference follows
   * it: in "s. 50(3)(c) and word" or "s. 53B-53D and cross-heading" the words after "and" qualify
   * the reference before them, and splitting there would leave an unclassifiable fragment.
   */
  const items = value
    .split(/\s*[,;]\s*|\s+and\s+(?=(?:[A-Za-z]{1,4}\.\s|[0-9]))/)
    .filter(Boolean);
  let sawOther = false;
  let sawUnclassified = false;
  let carryingKind = false;
  for (const item of items) {
    const sameKind = item.startsWith(`${plural} `) || item.startsWith(`${single} `);
    const bare = /^[0-9]+[A-Z]*(?:\(|$|\s)/.test(item);
    if (sameKind || (bare && carryingKind)) {
      carryingKind = true;
      const body = sameKind ? item.slice(item.indexOf(' ') + 1).trim() : item;
      const range = /^([0-9]+)([A-Z]*)\s*[-–]\s*([0-9]+)([A-Z]*)(?![0-9A-Za-z])/.exec(body);
      if (range) {
        const lo = Number(range[1]);
        const hi = Number(range[3]);
        const base = Number(/^[0-9]+/.exec(label.number)![0]);
        if (base < lo || base > hi) {
          sawOther = true;
        } else if (target !== undefined && target > lo && target < hi) {
          return 'provision';
        } else if (target !== undefined && !range[2] && !range[4]) {
          return 'provision';
        } else {
          /* An end of the range, with letters on one side or the other: say so, do not guess. */
          sawUnclassified = true;
        }
        continue;
      }
      const number = /^([0-9]+[A-Z]*)(?![0-9A-Za-z])/.exec(body);
      if (!number) {
        sawUnclassified = true;
        continue;
      }
      if (number[1] === label.number) return 'provision';
      sawOther = true;
      continue;
    }
    carryingKind = false;
    const part = /^Pts?\.\s*([0-9]+[A-Z]*)(?![0-9A-Za-z])/.exec(item);
    if (part) {
      if (containingPart && part[1] === containingPart) return 'container';
      sawOther = true;
      continue;
    }
    if (/^(?:Sch|Schs|s|ss|art|arts|reg|regs|r|rr|para|paras|Ch|Chs|Pt|Pts)\.\s/.test(item)) {
      sawOther = true;
      continue;
    }
    sawUnclassified = true;
  }
  if (sawUnclassified) return 'unclassified';
  return sawOther ? 'other' : 'unclassified';
}

/* -------------------------------------------------------------------------- */
/* The reading                                                                 */
/* -------------------------------------------------------------------------- */

export interface ProvisionReading {
  /** The provision's text: heading, number and words, without annotation references. */
  text: string;
  /** The nearest RestrictExtent from the provision outwards, e.g. "E+W". */
  extent?: string;
  /** `Status` on the provision or its group, e.g. "Prospective". */
  status?: string;
  /** `Match` on the provision or its group; "false" means not the version requested. */
  match?: string;
  /** The text is only the dots that stand for a repealed provision. */
  repealed: boolean;
  /** `ukm:DocumentStatus`: "revised" for the current text, "final" for the text as enacted. */
  edition?: string;
  /** Effects in the currency signal, as canonical identity strings, sorted. */
  currencyEffects: string[];
  /** Effects that clearly concern another provision. Counted, reported, not in the signal. */
  otherEffects: number;
}

export type ProvisionResult =
  | { ok: true; reading: ProvisionReading }
  | { ok: false; failure: ClmlFailure }
  | { ok: false; failure: 'provision-missing' };

function effectIdentity(effect: XmlElement): string {
  const a = effect.attrs;
  const inForce = (findAll(effect, 'InForce', 1_000) ?? [])
    .map((f) =>
      ['Date', 'Applied', 'Prospective', 'Qualification']
        .map((key) => `${key}=${f.attrs[key] ?? ''}`)
        .join(','),
    )
    .sort()
    .join(';');
  return [
    a.EffectId ?? '',
    a.Type ?? '',
    a.AffectedProvisions ?? '',
    a.RequiresApplied ?? '',
    inForce,
  ].join('\u001F');
}

/**
 * Read the cited provision out of a parsed CLML document.
 *
 * The provision is found by IDENTITY — the element whose DocumentURI is the citation — never by
 * position, so a document that answers with a different provision is `provision-missing`, not a
 * reading of the wrong text.
 */
export function readProvision(root: XmlElement, citationUrl: string): ProvisionResult {
  if (!isClmlRoot(root)) return { ok: false, failure: 'not-clml' };
  const identity = documentIdentity(citationUrl);
  if (!identity) return { ok: false, failure: 'provision-missing' };
  const located = locate(root, identity);
  if (!located) return { ok: false, failure: 'provision-missing' };

  /* The unit: the provision with its group's heading, when the group holds only this provision. */
  const parent = located.path.at(-2);
  const groupIsUnit =
    parent !== undefined &&
    localName(parent.name).endsWith('group') &&
    parent.children.filter((c) => typeof c !== 'string' && localName(c.name) !== 'Title')
      .length === 1;
  const unit = groupIsUnit ? parent! : located.element;
  const unitPath = groupIsUnit ? located.path.slice(0, -1) : located.path;

  const parts: string[] = [];
  textOf(unit, parts);
  const text = normalizeText(parts);

  const ownWords: string[] = [];
  for (const child of located.element.children) {
    if (typeof child === 'string') ownWords.push(child);
    else if (localName(child.name) !== 'Pnumber') textOf(child, ownWords);
  }
  const repealed = !/\p{L}/u.test(normalizeText(ownWords));

  let extent: string | undefined;
  for (let k = located.path.length - 1; k >= 0 && extent === undefined; k -= 1) {
    extent = located.path[k]!.attrs.RestrictExtent;
  }
  const status = located.element.attrs.Status ?? unit.attrs.Status;
  const match = located.element.attrs.Match ?? unit.attrs.Match;

  const editionElement = findAll(root, 'DocumentStatus', 10);
  const edition = editionElement?.[0]?.attrs.Value;

  const effects = findAll(root, 'UnappliedEffect', CLML_LIMITS.maxEffects);
  if (!effects) return { ok: false, failure: 'effects-limit' };
  const label = provisionLabel(citationUrl);
  const containingPart = unitPath
    .filter((e) => localName(e.name) === 'Part')
    .map((e) => {
      const number = e.children.find(
        (c): c is XmlElement => typeof c !== 'string' && localName(c.name) === 'Number',
      );
      const words: string[] = [];
      if (number) textOf(number, words);
      return partNumber(normalizeText(words));
    })
    .find(Boolean);

  const currencyEffects: string[] = [];
  let otherEffects = 0;
  for (const effect of effects) {
    const relevance = effectRelevance(effect.attrs.AffectedProvisions, label, containingPart);
    if (relevance === 'other') otherEffects += 1;
    else currencyEffects.push(effectIdentity(effect));
  }
  currencyEffects.sort();

  return {
    ok: true,
    reading: { text, extent, status, match, repealed, edition, currencyEffects, otherEffects },
  };
}

/** Parse and read in one step. */
export function readProvisionDocument(raw: string, citationUrl: string): ProvisionResult {
  const parsed = parseXml(raw);
  if (!parsed.ok) return parsed;
  return readProvision(parsed.root, citationUrl);
}

/**
 * The evidence fingerprint: edition, extent, status facts and text, under the model version.
 * The unapplied effects are NOT in it. They are the currency signal below.
 */
export function provisionFingerprint(
  reading: ProvisionReading,
  version: string = CLML_MODEL_VERSION,
): string {
  const canonical = [
    `edition=${reading.edition ?? ''}`,
    `extent=${reading.extent ?? ''}`,
    `status=${reading.status ?? ''}`,
    `match=${reading.match ?? ''}`,
    `repealed=${reading.repealed}`,
    reading.text,
  ].join('\u001F');
  return createHash('sha256').update(version).update('\n').update(canonical).digest('hex');
}

/** The currency signal: a digest of the effects that concern the provision, and how many. */
export function currencyDigest(
  reading: ProvisionReading,
  version: string = CLML_MODEL_VERSION,
): string {
  return createHash('sha256')
    .update(`${version}/currency`)
    .update('\n')
    .update(reading.currencyEffects.join('\n'))
    .digest('hex');
}

/** Whether a policy observes a source through the provision model. */
export function readsProvision(scope: { mode?: string } | undefined): boolean {
  return scope?.mode === 'provision';
}
