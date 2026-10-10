import { describe, expect, it } from 'vitest';
import {
  decodeTextBody,
  httpCharset,
  prescanMetaCharset,
  processingVersion,
  resolveEncodingLabel,
  sniffBom,
  textFamily,
  xmlDeclarationEncoding,
} from '@/monitoring/decode';

/**
 * Wave 148 — the decoder, on synthetic bytes.
 *
 * Every case is built from bytes rather than strings, because the defect this replaces lived in the
 * gap between the two: a page whose bytes were ISO-8859-1 was read as UTF-8, and the string that
 * came out looked like text.
 */

const utf8 = (s: string) => new Uint8Array(Buffer.from(s, 'utf8'));
/* ISO-8859-1 bytes; identical to windows-1252 for every character used here. */
const latin1 = (s: string) => new Uint8Array(Buffer.from(s, 'latin1'));
const concat = (...parts: Uint8Array[]) =>
  new Uint8Array(Buffer.concat(parts.map((p) => Buffer.from(p))));

const BELGIAN =
  'la police technique et scientifique, sans préjudice des attributions de l’Institut';
const BELGIAN_LATIN =
  "la police technique et scientifique, sans préjudice des attributions de l'Institut";
const GERMAN =
  'Die Bundespolizei nimmt die Aufgaben nach § 2 wahr; Grenzschutz für Länder, Straße';
const page = (head: string, body: string) =>
  `<!doctype html><html><head>${head}</head><body><main>${body}</main></body></html>`;

describe('decoding by declaration', () => {
  it('reads UTF-8 European text exactly', () => {
    const text = 'Česká, Łódź, Győr, Straße, Øresund, préjudice';
    const r = decodeTextBody(
      utf8(page('<meta charset="utf-8">', text)),
      'text/html; charset=utf-8',
    );
    expect(r.ok && r.text.includes(text)).toBe(true);
    expect(r.ok && r.encoding).toBe('utf-8');
    expect(r.ok && r.source).toBe('http');
  });

  it('reads a Belgian-style page declared ISO-8859-1 in the header as windows-1252', () => {
    const r = decodeTextBody(latin1(page('', BELGIAN_LATIN)), 'text/html; charset=ISO-8859-1');
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.text).toContain('sans préjudice des attributions');
    expect(r.text).not.toContain('\uFFFD');
    expect(r.encoding).toBe('windows-1252');
    expect(r.source).toBe('http');
  });

  it('reads a German-style page declared only in its own <meta>', () => {
    const bytes = latin1(
      page('<meta http-equiv="Content-Type" content="text/html; charset=iso-8859-1">', GERMAN),
    );
    const r = decodeTextBody(bytes, 'text/html');
    expect(r.ok && r.text.includes('§ 2 wahr; Grenzschutz für Länder, Straße')).toBe(true);
    expect(r.ok && r.source).toBe('meta');
    expect(r.ok && r.encoding).toBe('windows-1252');
  });

  it('the old decoder corrupted exactly these characters, and this one does not', () => {
    const bytes = latin1(page('<meta charset="iso-8859-1">', GERMAN));
    const before = new TextDecoder('utf-8').decode(bytes);
    /* One replacement per non-ASCII character in the sample: §, ü, ä and ß. */
    const nonAscii = [...GERMAN].filter((c) => c.charCodeAt(0) > 0x7f).length;
    expect(nonAscii).toBe(4);
    expect((before.match(/\uFFFD/g) ?? []).length, 'the defect is not reproduced').toBe(
      nonAscii,
    );
    const after = decodeTextBody(bytes, 'text/html');
    expect(after.ok && (after.text.match(/\uFFFD/g) ?? []).length).toBe(0);
  });
});

describe('labels', () => {
  it.each([
    ['ISO-8859-1', 'windows-1252'],
    ['latin1', 'windows-1252'],
    ['iso_8859-1', 'windows-1252'],
    ['  l1  ', 'windows-1252'],
    ['UTF8', 'utf-8'],
    ['unicode-1-1-utf-8', 'utf-8'],
    ['windows-1251', 'windows-1251'],
  ])('%s resolves to %s', (label, canonical) => {
    expect(resolveEncodingLabel(label)).toBe(canonical);
  });

  it.each([
    'x-user-defined',
    'replacement',
    'iso-2022-kr',
    'hz-gb-2312',
    'no-such-encoding',
    '',
  ])('%s is not read', (label) => {
    expect(resolveEncodingLabel(label)).toBeUndefined();
  });

  it('reads a quoted charset parameter, and only the charset parameter', () => {
    expect(httpCharset('text/html; boundary=x; charset="ISO-8859-1"')).toBe('ISO-8859-1');
    expect(httpCharset('text/html')).toBeUndefined();
    expect(httpCharset('text/html; charsetx=utf-8')).toBeUndefined();
  });
});

describe('precedence: byte-order mark, then header, then the document', () => {
  it('a UTF-8 byte-order mark overrides a header that says otherwise, and is not part of the text', () => {
    const bytes = concat(new Uint8Array([0xef, 0xbb, 0xbf]), utf8(page('', 'préjudice')));
    const r = decodeTextBody(bytes, 'text/html; charset=windows-1251');
    expect(r.ok && r.encoding).toBe('utf-8');
    expect(r.ok && r.source).toBe('bom');
    expect(r.ok && r.text.startsWith('<!doctype')).toBe(true);
  });

  it('reads UTF-16 only when a byte-order mark says so', () => {
    const body = Buffer.from(page('', 'Łódź'), 'utf16le');
    const r = decodeTextBody(
      concat(new Uint8Array([0xff, 0xfe]), new Uint8Array(body)),
      'text/html',
    );
    expect(r.ok && r.encoding).toBe('utf-16le');
    expect(r.ok && r.text.includes('Łódź')).toBe(true);
    expect(sniffBom(new Uint8Array([0xfe, 0xff]))?.encoding).toBe('utf-16be');
  });

  it('a header and a <meta> that disagree: the header wins, as it does in a browser', () => {
    const bytes = utf8(page('<meta charset="iso-8859-1">', 'préjudice'));
    const r = decodeTextBody(bytes, 'text/html; charset=utf-8');
    expect(r.ok && r.source).toBe('http');
    expect(r.ok && r.text.includes('préjudice')).toBe(true);
  });

  it('nothing declared and valid UTF-8: read as UTF-8, by default', () => {
    const r = decodeTextBody(utf8(page('', 'préjudice')), 'text/html');
    expect(r.ok && r.encoding).toBe('utf-8');
    expect(r.ok && r.source).toBe('default');
  });

  it('nothing declared and not UTF-8: a failure, never a guess', () => {
    const r = decodeTextBody(latin1(page('', BELGIAN_LATIN)), 'text/html');
    expect(r).toMatchObject({
      ok: false,
      reason: 'malformed',
      encoding: 'utf-8',
      source: 'default',
    });
  });
});

describe('failures are failures', () => {
  it('malformed UTF-8 is refused, not repaired', () => {
    const bytes = concat(utf8('<p>A'), new Uint8Array([0xe9]), utf8('B</p>'));
    expect(decodeTextBody(bytes, 'text/html; charset=utf-8')).toMatchObject({
      ok: false,
      reason: 'malformed',
      encoding: 'utf-8',
    });
  });

  it('a literal, legally encoded U+FFFD is text; a decoder-introduced one is a failure', () => {
    const literal = decodeTextBody(utf8('<p>a \uFFFD b</p>'), 'text/html; charset=utf-8');
    expect(literal.ok && literal.text).toContain('a \uFFFD b');
    const corrupt = decodeTextBody(
      concat(utf8('<p>a '), new Uint8Array([0xff]), utf8(' b</p>')),
      'text/html; charset=utf-8',
    );
    expect(corrupt.ok).toBe(false);
  });

  it.each([
    ['text/html; charset=x-user-defined', 'x-user-defined'],
    ['text/html; charset=iso-2022-kr', 'iso-2022-kr'],
    ['text/html; charset=no-such', 'no-such'],
  ])(
    'a declared but unsupported encoding (%s) is never read as UTF-8',
    (contentType, label) => {
      expect(decodeTextBody(utf8('<p>plain ascii</p>'), contentType)).toMatchObject({
        ok: false,
        reason: 'unsupported-encoding',
        encoding: label,
        source: 'http',
      });
    },
  );

  it('an unsupported <meta> declaration is a failure too, not a fall-through to UTF-8', () => {
    expect(
      decodeTextBody(utf8(page('<meta charset="no-such">', 'x')), 'text/html'),
    ).toMatchObject({
      ok: false,
      reason: 'unsupported-encoding',
      source: 'meta',
    });
  });
});

describe('the HTML prescan', () => {
  it('ignores a declaration inside a comment, and finds the real one after it', () => {
    const head = '<!-- <meta charset="windows-1251"> --><meta charset="iso-8859-1">';
    expect(prescanMetaCharset(utf8(head))).toBe('iso-8859-1');
  });

  it('is not misled by a ">" inside a quoted attribute of an earlier tag', () => {
    const head = '<link title="a > b" href="x"><meta charset="iso-8859-1">';
    expect(prescanMetaCharset(utf8(head))).toBe('iso-8859-1');
  });

  it('reads only the first 1,024 bytes', () => {
    const late = `<!doctype html><html><head><title>${'x'.repeat(1100)}</title><meta charset="iso-8859-1">`;
    expect(prescanMetaCharset(utf8(late))).toBeUndefined();
  });

  it('applies the prescan’s own substitutions: UTF-16 becomes UTF-8, x-user-defined becomes windows-1252', () => {
    const asUtf16 = decodeTextBody(
      utf8(page('<meta charset="utf-16">', 'préjudice')),
      'text/html',
    );
    expect(asUtf16.ok && asUtf16.encoding).toBe('utf-8');
    const asUser = decodeTextBody(
      latin1(page('<meta charset="x-user-defined">', 'é')),
      'text/html',
    );
    expect(asUser.ok && asUser.encoding).toBe('windows-1252');
  });

  it('does not apply HTML rules to plain text', () => {
    const bytes = utf8('<meta charset="iso-8859-1"> préjudice');
    const r = decodeTextBody(bytes, 'text/plain');
    expect(r.ok && r.encoding).toBe('utf-8');
    expect(r.ok && r.source).toBe('default');
  });
});

describe('the XML path', () => {
  const doc = (encoding: string, text: string) =>
    `<?xml version="1.0" encoding="${encoding}"?><Legislation><P>${text}</P></Legislation>`;

  it('reads the declaration, and the header outranks it', () => {
    expect(xmlDeclarationEncoding(utf8(doc('UTF-8', 'x')))).toBe('UTF-8');
    const declared = decodeTextBody(utf8(doc('UTF-8', 'Łódź')), 'application/xml');
    expect(declared.ok && declared.source).toBe('xml-declaration');
    const header = decodeTextBody(utf8(doc('UTF-8', 'Łódź')), 'application/xml; charset=utf-8');
    expect(header.ok && header.source).toBe('http');
  });

  it('reads nothing but UTF-8 and UTF-16 as XML, wherever the declaration comes from', () => {
    expect(decodeTextBody(latin1(doc('ISO-8859-1', 'é')), 'application/xml')).toMatchObject({
      ok: false,
      reason: 'unsupported-encoding',
      source: 'xml-declaration',
    });
    expect(
      decodeTextBody(utf8(doc('UTF-8', 'x')), 'application/xml; charset=iso-8859-1'),
    ).toMatchObject({
      ok: false,
      reason: 'unsupported-encoding',
      source: 'http',
    });
  });

  it('classifies media types into the three families and nothing else', () => {
    expect(textFamily('text/html; charset=utf-8')).toBe('html');
    expect(textFamily('application/xhtml+xml')).toBe('xml');
    expect(textFamily('text/xml')).toBe('xml');
    expect(textFamily('text/plain')).toBe('text');
    expect(textFamily('application/pdf')).toBeUndefined();
    expect(textFamily(undefined)).toBeUndefined();
  });
});

describe('the version follows the decoding path', () => {
  it('UTF-8 keeps the version; any other encoding is named in it', () => {
    expect(processingVersion('html-text-2', 'utf-8')).toBe('html-text-2');
    expect(processingVersion('html-text-2', undefined)).toBe('html-text-2');
    expect(processingVersion('html-text-2', 'windows-1252')).toBe('html-text-2+windows-1252');
    expect(processingVersion('clml-provision-1', 'utf-16le')).toBe('clml-provision-1+utf-16le');
  });

  it('THE INVARIANT: wherever fatal UTF-8 decoding succeeds, it equals the decoder used before', () => {
    /*
     * The reason UTF-8 text may keep the version it always had. Checked on crafted sequences and on
     * a few thousand seeded random ones, including invalid ones: wherever the fatal decoder
     * accepts, the replacement-mode decoder that preceded Wave 148 produced the identical string.
     */
    let seed = 148;
    const rand = () => {
      seed = (seed * 1103515245 + 12345) & 0x7fffffff;
      return seed;
    };
    const samples: Uint8Array[] = [
      utf8(BELGIAN),
      utf8(GERMAN),
      concat(new Uint8Array([0xef, 0xbb, 0xbf]), utf8('é')),
      utf8('\uFFFD'),
    ];
    for (let n = 0; n < 3000; n += 1) {
      const len = rand() % 12;
      samples.push(new Uint8Array(Array.from({ length: len }, () => rand() % 256)));
    }
    let accepted = 0;
    for (const bytes of samples) {
      let strict: string;
      try {
        strict = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
      } catch {
        continue;
      }
      accepted += 1;
      const r = decodeTextBody(bytes, 'text/html; charset=utf-8');
      expect(r.ok && r.text).toBe(new TextDecoder('utf-8').decode(bytes));
      expect(strict).toBe(new TextDecoder('utf-8').decode(bytes));
    }
    expect(accepted, 'the sample never exercised the accepting branch').toBeGreaterThan(100);
  });
});
