import { createServer, type Server } from 'node:http';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { observeUrl } from '../../scripts/monitoring/fetch.mjs';
import { assessAddress, assessRedirect, assessUrl } from '@/monitoring/url-safety';
import { buildObservation } from '@/monitoring/observe';
import {
  acceptObservation,
  classifyChange,
  emptyBaseline,
  type BaselineEntry,
} from '@/monitoring/history';
import { fingerprint, NORMALIZER_VERSION } from '@/monitoring/normalize';
import { mayAutoRenew } from '@/publication/lease';
import type { MonitoringPolicy, Observation } from '@/monitoring/types';

/**
 * Wave 148 — decoding through the real transport, against a loopback server.
 *
 * The unit tests prove the decoder on bytes. These prove the transport hands it the right bytes
 * and the right header, that a character split across two network chunks survives, that the
 * ceiling still bites, that a PDF is still never decoded — and, end to end, the four properties the
 * migration depends on: a decoding change is not reported as a content change, a genuine wording
 * change still is, a decoding failure can neither be accepted nor renew a lease.
 */

let server: Server;
let base = '';
let mutableReads = 0;

const page = (head: string, body: string) =>
  `<!doctype html><html><head><title>Fixture</title>${head}</head><body><main>${body}</main></body></html>`;
const BELGIAN =
  "<p>la police technique et scientifique, sans préjudice des attributions de l'Institut</p>";
const BELGIAN_CHANGED =
  "<p>la police technique et scientifique, sans préjudice des compétences de l'Institut</p>";
const GERMAN =
  '<p>Die Bundespolizei nimmt die Aufgaben nach § 2 wahr; Grenzschutz für Länder</p>';
const PDF = Buffer.concat([
  Buffer.from('%PDF-1.7\n'),
  Buffer.from([0xe9, 0xff, 0xc3, 0x28, 0x00, 0x80]),
]);

beforeAll(async () => {
  server = createServer((req, res) => {
    const path = new URL(req.url ?? '/', 'http://127.0.0.1').pathname;
    const send = (contentType: string, bytes: Buffer) => {
      res.writeHead(200, { 'content-type': contentType });
      res.end(bytes);
    };
    switch (path) {
      case '/utf8':
        return send('text/html; charset=utf-8', Buffer.from(page('', BELGIAN), 'utf8'));
      case '/belgian':
        return send(
          'text/html; charset=ISO-8859-1',
          Buffer.from(page('<meta charset="iso-8859-1">', BELGIAN), 'latin1'),
        );
      case '/belgian-mutable':
        /* The same address, its wording changed between the first request and the next. */
        mutableReads += 1;
        return send(
          'text/html; charset=ISO-8859-1',
          Buffer.from(page('', mutableReads === 1 ? BELGIAN : BELGIAN_CHANGED), 'latin1'),
        );
      case '/belgian-changed':
        return send(
          'text/html; charset=ISO-8859-1',
          Buffer.from(page('', BELGIAN_CHANGED), 'latin1'),
        );
      case '/german-meta':
        return send(
          'text/html',
          Buffer.from(
            page(
              '<meta http-equiv="content-type" content="text/html; charset=iso-8859-1">',
              GERMAN,
            ),
            'latin1',
          ),
        );
      case '/malformed':
        return send(
          'text/html; charset=utf-8',
          Buffer.concat([
            Buffer.from(page('', '<p>A')),
            Buffer.from([0xe9]),
            Buffer.from('B</p>'),
          ]),
        );
      case '/undeclared-latin':
        return send('text/html', Buffer.from(page('', BELGIAN), 'latin1'));
      case '/unsupported':
        return send('text/html; charset=x-user-defined', Buffer.from(page('', '<p>ascii</p>')));
      case '/xml':
        return send(
          'application/xml',
          Buffer.from(
            '<?xml version="1.0" encoding="UTF-8"?><Legislation><P>Łódź</P></Legislation>',
            'utf8',
          ),
        );
      case '/pdf':
        return send('application/pdf', PDF);
      case '/large-legacy':
        return send('text/html; charset=ISO-8859-1', Buffer.alloc(64 * 1024, 0xe9));
      case '/split': {
        /* "préjudice" in UTF-8, with the two bytes of "é" written in two separate network writes. */
        const bytes = Buffer.from(page('', '<p>sans préjudice</p>'), 'utf8');
        const cut = bytes.indexOf(0xc3) + 1;
        res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
        res.write(bytes.subarray(0, cut));
        setTimeout(() => res.end(bytes.subarray(cut)), 20);
        return;
      }
      default:
        res.writeHead(404, { 'content-type': 'text/plain' });
        res.end('not found');
    }
  });
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', () => resolve()));
  const address = server.address();
  base = `http://127.0.0.1:${typeof address === 'object' && address ? address.port : 0}`;
});

afterAll(async () => {
  await new Promise<void>((resolve) => server.close(() => resolve()));
});

const deps = () => ({
  assessUrl: (url: string) => (url.startsWith(base) ? { safe: true } : assessUrl(url)),
  assessRedirect: (target: string, hops: number, max: number) =>
    target.startsWith(base) && hops < max ? { safe: true } : assessRedirect(target, hops, max),
  assessAddress: (address: string) =>
    address === '127.0.0.1' || address === '::1' ? { safe: true } : assessAddress(address),
});

const policy = (over: Partial<MonitoringPolicy> = {}): MonitoringPolicy => ({
  sourceId: 'fixture',
  eligible: true,
  mode: 'content',
  expectedContentTypes: ['text/html', 'application/xhtml+xml', 'text/plain'],
  timeoutMs: 2_000,
  maxBytes: 2 * 1024 * 1024,
  maxRedirects: 5,
  ...over,
});

const AT = '2026-10-10T09:00:00.000Z';
const observe = async (path: string, p = policy()): Promise<Observation> =>
  buildObservation(p, `${base}${path}`, await observeUrl(`${base}${path}`, p, deps()), AT);
const transport = (path: string, p = policy()) => observeUrl(`${base}${path}`, p, deps());

const asBaseline = (o: Observation): BaselineEntry =>
  acceptObservation(emptyBaseline('2026-10-10'), o, '2026-10-10').entries[o.sourceId]!;

describe('the transport decodes as declared', () => {
  it('a Belgian-style page declared ISO-8859-1 arrives as its text, named windows-1252', async () => {
    const r = await transport('/belgian');
    expect(r.body).toContain('sans préjudice des attributions');
    expect(r.body).not.toContain('\uFFFD');
    expect(r.encoding).toBe('windows-1252');
    expect(r.encodingSource).toBe('http');
  });

  it('a German-style page declared only in its <meta> arrives as its text', async () => {
    const r = await transport('/german-meta');
    expect(r.body).toContain('§ 2 wahr; Grenzschutz für Länder');
    expect(r.encodingSource).toBe('meta');
  });

  it('a character split across two network chunks is decoded whole', async () => {
    const r = await transport('/split');
    expect(r.body).toContain('sans préjudice');
    expect(r.encoding).toBe('utf-8');
  });

  it('the XML path reads the declaration', async () => {
    const r = await transport('/xml', policy({ expectedContentTypes: ['application/xml'] }));
    expect(r.body).toContain('Łódź');
    expect(r.encodingSource).toBe('xml-declaration');
  });

  it('a PDF is still bytes, untouched by any decoder', async () => {
    const r = await transport('/pdf', policy({ expectedContentTypes: ['application/pdf'] }));
    expect(r.body).toBeUndefined();
    expect(Buffer.from(r.bodyBytes!).equals(PDF)).toBe(true);
  });

  it('the byte ceiling still bites before any decoding', async () => {
    const r = await transport('/large-legacy', policy({ maxBytes: 1024 }));
    expect(r.failure).toBe('too-large');
    expect(r.body).toBeUndefined();
  });
});

describe('a body that cannot be decoded as declared is a failure, with no fingerprint', () => {
  it.each([
    ['/malformed', 'undecodable-body:malformed:utf-8'],
    ['/undeclared-latin', 'undecodable-body:malformed:utf-8'],
    ['/unsupported', 'undecodable-body:unsupported-encoding:x-user-defined'],
  ])('%s', async (path, diagnostic) => {
    const o = await observe(path);
    expect(o.outcome).toBe('malformed-response');
    expect(o.diagnostic).toBe(diagnostic);
    expect(o.fingerprint).toBeUndefined();
    expect(o.normalizerVersion).toBeUndefined();
  });

  it('cannot be accepted as a baseline', async () => {
    const o = await observe('/malformed');
    const baseline = emptyBaseline('2026-10-10');
    expect(acceptObservation(baseline, o, '2026-10-10')).toBe(baseline);
  });

  it('cannot renew a lease', async () => {
    const good = await observe('/utf8');
    const failed = { ...(await observe('/malformed')), sourceId: good.sourceId };
    const accepted = {
      sourceId: good.sourceId,
      fingerprint: good.fingerprint,
      normalizerVersion: good.normalizerVersion,
      acceptedOn: '2026-10-10',
      volatility: 'structural',
    };
    expect(mayAutoRenew(accepted, good)).toBe(true);
    expect(mayAutoRenew(accepted, failed)).toBe(false);
  });
});

describe('a pending migration cannot pass for renewed freshness', () => {
  /*
   * The case Wave 149 left open for the ten sources that did not answer: an entry accepted under the
   * old UTF-8-only decoder, met again by the corrected transport reading the same legacy bytes. Its
   * lease must not renew on that observation, whether the stored fingerprint is the old one or —
   * the forged case — happens to equal the new one under the old version label.
   */
  it('an old html-text-2 acceptance does not renew on a legacy-decoded observation', async () => {
    const corrected = await observe('/belgian');
    expect(corrected.normalizerVersion).toBe('html-text-2+windows-1252');
    const accepted = {
      sourceId: corrected.sourceId,
      fingerprint: fingerprint('sans pr\uFFFDjudice', 'html-text-2'),
      normalizerVersion: 'html-text-2',
      acceptedOn: '2026-09-19',
      volatility: 'structural',
    };
    expect(mayAutoRenew(accepted, corrected)).toBe(false);
    expect(mayAutoRenew({ ...accepted, fingerprint: corrected.fingerprint }, corrected)).toBe(
      false,
    );
  });

  it('a source that does not answer cannot renew either', async () => {
    const accepted = {
      sourceId: 'fixture',
      fingerprint: (await observe('/belgian')).fingerprint,
      normalizerVersion: 'html-text-2+windows-1252',
      acceptedOn: '2026-10-10',
      volatility: 'structural',
    };
    const refused = await observe('/missing');
    expect(refused.outcome).not.toBe('content-observed');
    expect(mayAutoRenew(accepted, refused)).toBe(false);
  });
});

describe('versions: a decoding change is not a content change, and a content change still is', () => {
  it('UTF-8 text keeps html-text-2 and its fingerprint exactly', async () => {
    const o = await observe('/utf8');
    expect(o.normalizerVersion).toBe(NORMALIZER_VERSION);
    expect(o.normalizerVersion).toBe('html-text-2');
  });

  it('legacy-decoded text is versioned by its encoding', async () => {
    const o = await observe('/belgian');
    expect(o.outcome).toBe('content-observed');
    expect(o.normalizerVersion).toBe('html-text-2+windows-1252');
  });

  it('a baseline made by the old UTF-8-only decoder is NOT compared with the corrected reading', async () => {
    /*
     * Reconstructs what the old pipeline accepted for these bytes: the same normalized text with
     * every non-ASCII byte replaced, fingerprinted under html-text-2.
     */
    const corrected = await observe('/belgian');
    const oldText = 'sans pr\uFFFDjudice';
    const oldBaseline: BaselineEntry = {
      ...asBaseline(corrected),
      fingerprint: fingerprint(oldText, 'html-text-2'),
      normalizerVersion: 'html-text-2',
    };
    const assessment = classifyChange(oldBaseline, corrected);
    expect(assessment.comparability).toBe('normalizer-version-differs');
    expect(assessment.class).toBe('not-comparable');
  });

  it('the same legacy bytes read twice are comparable and unchanged', async () => {
    const first = await observe('/belgian');
    const again = await observe('/belgian');
    const assessment = classifyChange(asBaseline(first), again);
    expect(assessment.comparability).toBe('comparable');
    expect(assessment.class).toBe('unchanged');
  });

  it('a genuine wording change under the same encoding still goes to a person', async () => {
    const before = await observe('/belgian-mutable');
    const after = await observe('/belgian-mutable');
    const assessment = classifyChange(asBaseline(before), after);
    expect(assessment.comparability).toBe('comparable');
    expect(assessment.class).toBe('content-differs');
  });

  it('the same text in two encodings is read identically, and still not silently compared', async () => {
    const asUtf8 = await transport('/utf8');
    const asLatin = await transport('/belgian');
    const text = (s?: string) => /<main>([\s\S]*)<\/main>/.exec(s ?? '')?.[1];
    expect(text(asLatin.body)).toBe(text(asUtf8.body));
    const a = await observe('/utf8');
    const b = await observe('/belgian');
    expect(classifyChange(asBaseline(a), b).comparability).toBe('normalizer-version-differs');
  });
});
