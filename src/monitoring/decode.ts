/**
 * Turning a response's bytes into text, the way its publisher declared them (Wave 148).
 *
 * ---------------------------------------------------------------------------
 * WHAT WAS WRONG
 * ---------------------------------------------------------------------------
 * The transport decoded every text body as UTF-8, in replacement mode. A Belgian statute declared
 * as ISO-8859-1 arrived with 11,403 U+FFFD; eight German statutes declared the same way arrived
 * with five to eight each; and every one of them was normalized, fingerprinted and accepted as
 * though it were the document. A decoder that invents characters, and a fingerprint that cannot
 * tell an invented one from a written one, is evidence that is not evidence.
 *
 * ---------------------------------------------------------------------------
 * THE POLICY, AND WHERE IT DIFFERS FROM A BROWSER
 * ---------------------------------------------------------------------------
 * The order is the standards' order, decided by media type and never by statistics:
 *
 *   HTML  — byte-order mark, HTTP `charset`, `<meta>` prescan of the first 1,024 bytes, UTF-8.
 *   XML   — byte-order mark, HTTP `charset`, the XML declaration's `encoding`, UTF-8.
 *   text  — byte-order mark, HTTP `charset`, UTF-8.
 *
 * Labels resolve through the runtime's own WHATWG label table (`TextDecoder`), so an alias such as
 * `latin1` or `iso_8859-1` is canonicalised exactly as the Encoding Standard says — to
 * windows-1252.
 *
 * Decoding is FATAL. Bytes that are not legal in the determined encoding are a failure, reported
 * as such; a literal U+FFFD that was legally encoded still decodes as itself.
 *
 * Deliberately stricter than a browser, and every difference is a refusal rather than a guess:
 * no autodetection and no locale default for an undeclared page that is not UTF-8; an unsupported
 * declaration fails instead of falling through to the next step; `x-user-defined` and the
 * `replacement` encoding are not read; XML is read only as UTF-8 or UTF-16; and a `<meta>`
 * declaration after the first 1,024 bytes is not acted on. docs/research/wave-148-text-decoding.md
 * gives the reasons.
 *
 * Pure: no clock, no network, no disk.
 */

/** Where the effective encoding came from. */
export type EncodingSource = 'bom' | 'http' | 'meta' | 'xml-declaration' | 'default';

export type DecodeFailureReason = 'malformed' | 'unsupported-encoding';

export type DecodeResult =
  | { ok: true; text: string; encoding: string; source: EncodingSource }
  | {
      ok: false;
      reason: DecodeFailureReason;
      /** The canonical encoding that was attempted, or the raw label that could not be resolved. */
      encoding: string;
      source: EncodingSource;
    };

/** The text families this decoder reads. Anything else is not decoded at all. */
export type TextFamily = 'html' | 'xml' | 'text' | 'json';

const HTML_TYPES = ['text/html'];
const XML_TYPES = ['application/xml', 'text/xml', 'application/xhtml+xml'];
const TEXT_TYPES = ['text/plain'];
/*
 * JSON (Wave 159), and only for the official statute-fragment reader: no other source expects it,
 * so a server that starts answering JSON to an HTML source is still a wrong media type there.
 * RFC 8259 §8.1 requires UTF-8 between systems, so UTF-8 is the only encoding read as JSON.
 */
const JSON_TYPES = ['application/json'];

/** XML processors must read UTF-8 and UTF-16; this one reads nothing else as XML. */
const XML_ENCODINGS = new Set(['utf-8', 'utf-16le', 'utf-16be']);

/** The prescan window the HTML Standard encourages, and the only in-document window read. */
export const PRESCAN_BYTES = 1024;

export function mediaTypeOf(contentType: string | undefined): string | undefined {
  return contentType?.split(';')[0]?.trim().toLowerCase() || undefined;
}

export function textFamily(contentType: string | undefined): TextFamily | undefined {
  const media = mediaTypeOf(contentType);
  if (!media) return undefined;
  if (HTML_TYPES.includes(media)) return 'html';
  if (XML_TYPES.includes(media)) return 'xml';
  if (TEXT_TYPES.includes(media)) return 'text';
  if (JSON_TYPES.includes(media)) return 'json';
  return undefined;
}

/**
 * A label resolved to its canonical encoding name, or undefined when the label names nothing this
 * decoder will read. Resolution is the runtime's WHATWG table; `replacement` (which the runtime
 * refuses outright) and `x-user-defined` are refused here.
 */
export function resolveEncodingLabel(label: string): string | undefined {
  const trimmed = label.trim();
  if (!trimmed) return undefined;
  let encoding: string;
  try {
    encoding = new TextDecoder(trimmed).encoding;
  } catch {
    return undefined;
  }
  if (encoding === 'x-user-defined' || encoding === 'replacement') return undefined;
  return encoding;
}

/** The `charset` parameter of a Content-Type header, unquoted, or undefined. */
export function httpCharset(contentType: string | undefined): string | undefined {
  if (!contentType) return undefined;
  for (const part of contentType.split(';').slice(1)) {
    const eq = part.indexOf('=');
    if (eq < 0) continue;
    if (part.slice(0, eq).trim().toLowerCase() !== 'charset') continue;
    const value = part
      .slice(eq + 1)
      .trim()
      .replace(/^"(.*)"$/, '$1')
      .trim();
    return value || undefined;
  }
  return undefined;
}

/** WHATWG BOM sniffing: UTF-8 (3 bytes), UTF-16BE and UTF-16LE (2 bytes). */
export function sniffBom(bytes: Uint8Array): { encoding: string; length: number } | undefined {
  if (bytes.length >= 3 && bytes[0] === 0xef && bytes[1] === 0xbb && bytes[2] === 0xbf) {
    return { encoding: 'utf-8', length: 3 };
  }
  if (bytes.length >= 2 && bytes[0] === 0xfe && bytes[1] === 0xff) {
    return { encoding: 'utf-16be', length: 2 };
  }
  if (bytes.length >= 2 && bytes[0] === 0xff && bytes[1] === 0xfe) {
    return { encoding: 'utf-16le', length: 2 };
  }
  return undefined;
}

/** The first bytes as a string in which every byte is one character — safe for ASCII scanning. */
function asciiWindow(bytes: Uint8Array, limit: number): string {
  let out = '';
  const end = Math.min(bytes.length, limit);
  for (let i = 0; i < end; i += 1) out += String.fromCharCode(bytes[i]!);
  return out;
}

const isSpace = (c: string | undefined) =>
  c === ' ' || c === '\t' || c === '\n' || c === '\f' || c === '\r';
const isAsciiAlpha = (c: string | undefined) => c !== undefined && /[A-Za-z]/.test(c);

/** One attribute at `pos`, per the prescan's "get an attribute": name lower-cased, value raw. */
function getAttribute(
  s: string,
  start: number,
): { name: string; value: string; next: number } | undefined {
  let pos = start;
  while (pos < s.length && (isSpace(s[pos]) || s[pos] === '/')) pos += 1;
  if (pos >= s.length || s[pos] === '>') return undefined;
  let name = '';
  let value = '';
  for (;;) {
    if (pos >= s.length) return undefined;
    const c = s[pos]!;
    if (c === '=' && name !== '') {
      pos += 1;
      break;
    }
    if (isSpace(c)) {
      while (pos < s.length && isSpace(s[pos])) pos += 1;
      if (s[pos] !== '=') return { name, value: '', next: pos };
      pos += 1;
      break;
    }
    if (c === '/' || c === '>') return { name, value: '', next: pos };
    name += c.toLowerCase();
    pos += 1;
  }
  while (pos < s.length && isSpace(s[pos])) pos += 1;
  if (pos >= s.length) return undefined;
  const quote = s[pos];
  if (quote === '"' || quote === "'") {
    const close = s.indexOf(quote, pos + 1);
    if (close < 0) return undefined;
    value = s.slice(pos + 1, close);
    return { name, value, next: close + 1 };
  }
  while (pos < s.length && !isSpace(s[pos]) && s[pos] !== '>') {
    value += s[pos]!;
    pos += 1;
  }
  return { name, value, next: pos };
}

/** The HTML Standard's "extracting a character encoding from a meta element", for `content`. */
function charsetFromContent(content: string): string | undefined {
  const lower = content.toLowerCase();
  let from = 0;
  for (;;) {
    const at = lower.indexOf('charset', from);
    if (at < 0) return undefined;
    let pos = at + 'charset'.length;
    while (isSpace(content[pos])) pos += 1;
    if (content[pos] !== '=') {
      from = pos;
      continue;
    }
    pos += 1;
    while (isSpace(content[pos])) pos += 1;
    const quote = content[pos];
    if (quote === '"' || quote === "'") {
      const close = content.indexOf(quote, pos + 1);
      return close < 0 ? undefined : content.slice(pos + 1, close);
    }
    let value = '';
    while (pos < content.length && !isSpace(content[pos]) && content[pos] !== ';') {
      value += content[pos]!;
      pos += 1;
    }
    return value || undefined;
  }
}

/**
 * The raw label of the first `<meta>` encoding declaration in the first 1,024 bytes, following
 * the HTML Standard's prescan: comments are skipped, other tags are stepped over attribute by
 * attribute so a `>` inside a quoted value cannot end them early, and a `<meta>` counts only if it
 * carries `charset`, or `http-equiv="content-type"` with a `content` naming one.
 */
export function prescanMetaCharset(bytes: Uint8Array): string | undefined {
  const s = asciiWindow(bytes, PRESCAN_BYTES);
  let pos = 0;
  while (pos < s.length) {
    if (s.startsWith('<!--', pos)) {
      const end = s.indexOf('-->', pos + 2);
      if (end < 0) return undefined;
      pos = end + 3;
      continue;
    }
    if (
      s.slice(pos, pos + 5).toLowerCase() === '<meta' &&
      (isSpace(s[pos + 5]) || s[pos + 5] === '/')
    ) {
      let cursor = pos + 6;
      const seen = new Set<string>();
      let charset: string | undefined;
      let content: string | undefined;
      let pragma = false;
      for (;;) {
        const attr = getAttribute(s, cursor);
        if (!attr) break;
        cursor = attr.next;
        if (seen.has(attr.name)) continue;
        seen.add(attr.name);
        if (attr.name === 'http-equiv' && attr.value.toLowerCase() === 'content-type')
          pragma = true;
        else if (attr.name === 'content' && content === undefined) content = attr.value;
        else if (attr.name === 'charset' && charset === undefined) charset = attr.value;
      }
      if (charset !== undefined) return charset;
      if (pragma && content !== undefined) {
        const fromContent = charsetFromContent(content);
        if (fromContent !== undefined) return fromContent;
      }
      pos = cursor + 1;
      continue;
    }
    if (
      s[pos] === '<' &&
      (isAsciiAlpha(s[pos + 1]) || (s[pos + 1] === '/' && isAsciiAlpha(s[pos + 2])))
    ) {
      let cursor = pos + 2;
      while (cursor < s.length && !isSpace(s[cursor]) && s[cursor] !== '>') cursor += 1;
      for (;;) {
        const attr = getAttribute(s, cursor);
        if (!attr) break;
        cursor = attr.next;
      }
      pos = cursor + 1;
      continue;
    }
    if (s.startsWith('<!', pos) || s.startsWith('</', pos) || s.startsWith('<?', pos)) {
      const end = s.indexOf('>', pos + 1);
      if (end < 0) return undefined;
      pos = end + 1;
      continue;
    }
    pos += 1;
  }
  return undefined;
}

/** The `encoding` pseudo-attribute of an XML declaration at the very start, or undefined. */
export function xmlDeclarationEncoding(bytes: Uint8Array): string | undefined {
  const s = asciiWindow(bytes, 256);
  if (!s.startsWith('<?xml') || !(isSpace(s[5]) || s[5] === '?')) return undefined;
  const end = s.indexOf('?>');
  if (end < 0) return undefined;
  const match = /\sencoding\s*=\s*(["'])([A-Za-z][A-Za-z0-9._-]*)\1/.exec(s.slice(0, end));
  return match?.[2];
}

function decodeWith(
  bytes: Uint8Array,
  encoding: string,
  source: EncodingSource,
  offset = 0,
): DecodeResult {
  try {
    const text = new TextDecoder(encoding, { fatal: true, ignoreBOM: true }).decode(
      offset ? bytes.subarray(offset) : bytes,
    );
    return { ok: true, text, encoding, source };
  } catch {
    return { ok: false, reason: 'malformed', encoding, source };
  }
}

/**
 * Decode one text body by the rules of its media type. Returns a failure — never a guess — when
 * the declared encoding is unsupported or the bytes are not legal in it.
 */
export function decodeTextBody(
  bytes: Uint8Array,
  contentType: string | undefined,
): DecodeResult {
  const family = textFamily(contentType) ?? 'text';
  const permitted = (encoding: string) =>
    family === 'json' ? encoding === 'utf-8' : family !== 'xml' || XML_ENCODINGS.has(encoding);

  const bom = sniffBom(bytes);
  if (bom) {
    if (!permitted(bom.encoding)) {
      return {
        ok: false,
        reason: 'unsupported-encoding',
        encoding: bom.encoding,
        source: 'bom',
      };
    }
    return decodeWith(bytes, bom.encoding, 'bom', bom.length);
  }

  const declared = httpCharset(contentType);
  if (declared !== undefined) {
    const encoding = resolveEncodingLabel(declared);
    if (!encoding || !permitted(encoding)) {
      return {
        ok: false,
        reason: 'unsupported-encoding',
        encoding: encoding ?? declared.trim().toLowerCase(),
        source: 'http',
      };
    }
    return decodeWith(bytes, encoding, 'http');
  }

  if (family === 'html') {
    const meta = prescanMetaCharset(bytes);
    if (meta !== undefined) {
      const raw = meta.trim().toLowerCase();
      /* The prescan's own two substitutions: a document cannot declare itself UTF-16 in ASCII. */
      const label =
        raw === 'utf-16be' || raw === 'utf-16le' || raw === 'utf-16'
          ? 'utf-8'
          : raw === 'x-user-defined'
            ? 'windows-1252'
            : raw;
      const encoding = resolveEncodingLabel(label);
      if (!encoding) {
        return { ok: false, reason: 'unsupported-encoding', encoding: raw, source: 'meta' };
      }
      return decodeWith(bytes, encoding, 'meta');
    }
  }

  if (family === 'xml') {
    const declaredInDocument = xmlDeclarationEncoding(bytes);
    if (declaredInDocument !== undefined) {
      const encoding = resolveEncodingLabel(declaredInDocument);
      /* A UTF-16 declaration without a byte-order mark cannot be true of a document whose
         declaration was readable as ASCII; XML requires the mark for UTF-16. */
      if (
        !encoding ||
        encoding === 'utf-16le' ||
        encoding === 'utf-16be' ||
        !permitted(encoding)
      ) {
        return {
          ok: false,
          reason: 'unsupported-encoding',
          encoding: encoding ?? declaredInDocument.toLowerCase(),
          source: 'xml-declaration',
        };
      }
      return decodeWith(bytes, encoding, 'xml-declaration');
    }
  }

  return decodeWith(bytes, 'utf-8', 'default');
}

/**
 * The processing version for text decoded in `encoding`.
 *
 * THE INVARIANT THIS RESTS ON: for any bytes that fatal UTF-8 decoding accepts, the replacement-
 * mode decoder used before Wave 148 produced the identical string. So text decoded as UTF-8 keeps
 * the version it always had — its fingerprint, and its comparison with every accepted baseline,
 * are exactly what they were — and text decoded in any other encoding carries that encoding in its
 * version, which makes it incomparable with anything decoded differently. The label is set by the
 * decoding path, never by the text it produced.
 */
export function processingVersion(base: string, encoding: string | undefined): string {
  return !encoding || encoding === 'utf-8' ? base : `${base}+${encoding}`;
}
