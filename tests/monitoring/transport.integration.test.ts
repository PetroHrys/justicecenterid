import { createServer, type Server } from 'node:http';
import { gzipSync } from 'node:zlib';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { observeUrl } from '../../scripts/monitoring/fetch.mjs';
import { assessAddress, assessRedirect, assessUrl } from '@/monitoring/url-safety';
import { buildObservation } from '@/monitoring/observe';
import type { MonitoringPolicy } from '@/monitoring/types';

/**
 * The transport layer, against a real HTTP server on loopback.
 *
 * ---------------------------------------------------------------------------
 * WHY A LOCAL SERVER AND NOT THE INTERNET
 * ---------------------------------------------------------------------------
 * Every case here — a redirect chain that never ends, a gzip bomb, a truncated body, a
 * connection dropped mid-response — is either impossible or unethical to provoke against a real
 * publisher, and all of them are exactly what this layer exists to survive. A local server
 * makes them cheap, deterministic and repeatable, and it keeps the unit gate free of the
 * internet.
 *
 * ---------------------------------------------------------------------------
 * THE ONE PLACE THE SAFETY POLICY IS DELIBERATELY RELAXED
 * ---------------------------------------------------------------------------
 * The real policy refuses plain HTTP and refuses loopback, which is the whole point of it and
 * which also makes a local server unreachable. So these tests inject a TEST assessor that
 * permits `http://127.0.0.1:<port>` and nothing else, while still delegating every other
 * judgement — redirect targets included — to the real implementation. That way the redirect
 * safety test below proves the production rule rather than a test double of it.
 */

let server: Server;
let base = '';

const PDF_BINARY = Buffer.concat([
  Buffer.from('%PDF-1.7\n'),
  Buffer.from(Array.from({ length: 256 }, (_, i) => i)),
]);

const html = (body: string) =>
  `<!doctype html><html><head><title>Fixture</title></head><body><main>${body}</main></body></html>`;

beforeAll(async () => {
  server = createServer((req, res) => {
    const url = new URL(req.url ?? '/', 'http://127.0.0.1');
    const path = url.pathname;

    if (path === '/ok') {
      res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
      res.end(html('<p>You must be 18.</p>'));
      return;
    }
    if (path === '/ok-reindented') {
      res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
      res.end(html('\n   <p>\n     You must be 18.\n   </p>\n'));
      return;
    }
    if (path === '/ok-changed') {
      res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
      res.end(html('<p>You must be 19.</p>'));
      return;
    }
    if (path === '/gzip') {
      res.writeHead(200, {
        'content-type': 'text/html; charset=utf-8',
        'content-encoding': 'gzip',
      });
      res.end(gzipSync(Buffer.from(html('<p>You must be 18.</p>'))));
      return;
    }
    if (path === '/bomb') {
      /* 40 MB of zeros, ~40 KB on the wire. The ceiling must bite on DECODED bytes. */
      res.writeHead(200, {
        'content-type': 'text/html; charset=utf-8',
        'content-encoding': 'gzip',
      });
      res.end(gzipSync(Buffer.alloc(40 * 1024 * 1024, 0x61)));
      return;
    }
    if (path === '/redirect-once') {
      res.writeHead(302, { location: `${base}/ok` });
      res.end();
      return;
    }
    if (path === '/redirect-relative') {
      res.writeHead(301, { location: '/ok' });
      res.end();
      return;
    }
    if (path.startsWith('/redirect-loop')) {
      const n = Number(url.searchParams.get('n') ?? '0');
      res.writeHead(302, { location: `${base}/redirect-loop?n=${n + 1}` });
      res.end();
      return;
    }
    if (path === '/redirect-to-metadata') {
      res.writeHead(302, { location: 'https://169.254.169.254/latest/meta-data/' });
      res.end();
      return;
    }
    if (path === '/redirect-to-file') {
      res.writeHead(302, { location: 'file:///etc/passwd' });
      res.end();
      return;
    }
    if (path === '/redirect-no-location') {
      res.writeHead(302);
      res.end();
      return;
    }
    if (path === '/slow') {
      setTimeout(() => {
        res.writeHead(200, { 'content-type': 'text/html' });
        res.end(html('<p>late</p>'));
      }, 2_000);
      return;
    }
    if (path === '/pdf') {
      res.writeHead(200, { 'content-type': 'application/pdf' });
      res.end('%PDF-1.4 fixture');
      return;
    }
    if (path === '/pdf-binary') {
      /* Every byte value, so a UTF-8 decode anywhere on the path would be caught changing it. */
      res.writeHead(200, { 'content-type': 'application/pdf' });
      res.end(PDF_BINARY);
      return;
    }
    if (path === '/pdf-served-as-html') {
      res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
      res.end(html('<p>Document not found</p>'));
      return;
    }
    if (path === '/pdf-huge') {
      res.writeHead(200, { 'content-type': 'application/pdf' });
      res.end(Buffer.alloc(3 * 1024 * 1024, 0x25));
      return;
    }
    if (path === '/image') {
      res.writeHead(200, { 'content-type': 'image/png' });
      res.end(Buffer.from([0x89, 0x50, 0x4e, 0x47]));
      return;
    }
    if (path === '/challenge') {
      res.writeHead(200, { 'content-type': 'text/html' });
      res.end(html('<div id="cf-browser-verification">Just a moment...</div>'));
      return;
    }
    if (path === '/forbidden') {
      res.writeHead(403, { 'content-type': 'text/html' });
      res.end(html('<p>Forbidden</p>'));
      return;
    }
    if (path === '/gone') {
      res.writeHead(410, { 'content-type': 'text/html' });
      res.end('');
      return;
    }
    if (path === '/boom') {
      res.writeHead(503, { 'content-type': 'text/html' });
      res.end('');
      return;
    }
    if (path === '/throttled') {
      res.writeHead(429, { 'content-type': 'text/html' });
      res.end('');
      return;
    }
    if (path === '/hangup') {
      res.socket?.destroy();
      return;
    }
    res.writeHead(404, { 'content-type': 'text/html' });
    res.end('');
  });

  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const address = server.address();
  const port = typeof address === 'object' && address ? address.port : 0;
  base = `http://127.0.0.1:${port}`;
});

afterAll(async () => {
  await new Promise<void>((resolve) => server.close(() => resolve()));
});

/**
 * The test assessor. Permits the loopback fixture origin and delegates EVERYTHING else to the
 * production rules, so the redirect-safety cases below exercise the real policy.
 */
const deps = () => ({
  assessUrl: (url: string) => (url.startsWith(base) ? { safe: true } : assessUrl(url)),
  assessRedirect: (target: string, hops: number, max: number) =>
    hops >= max
      ? { safe: false, reason: 'too-many-redirects' }
      : target.startsWith(base)
        ? { safe: true }
        : assessRedirect(target, hops, max),
  assessAddress: (address: string) =>
    address === '127.0.0.1' || address === '::1' ? { safe: true } : assessAddress(address),
});

const policy = (over: Partial<MonitoringPolicy> = {}): MonitoringPolicy => ({
  sourceId: 'fixture',
  eligible: true,
  mode: 'content',
  expectedContentTypes: ['text/html', 'application/xhtml+xml', 'text/plain'],
  timeoutMs: 1_000,
  maxBytes: 2 * 1024 * 1024,
  maxRedirects: 5,
  ...over,
});

const AT = '2026-09-17T09:00:00.000Z';
const observe = async (path: string, p = policy()) => {
  const result = await observeUrl(`${base}${path}`, p, deps());
  return buildObservation(p, `${base}${path}`, result, AT);
};

describe('transport — success paths', () => {
  it('fetches, normalizes and fingerprints an ordinary page', async () => {
    const o = await observe('/ok');
    expect(o.outcome).toBe('content-observed');
    expect(o.status).toBe(200);
    expect(o.fingerprint).toMatch(/^[0-9a-f]{64}$/);
  });

  it('gives the same fingerprint for the same document reindented', async () => {
    const a = await observe('/ok');
    const b = await observe('/ok-reindented');
    expect(b.fingerprint).toBe(a.fingerprint);
  });

  it('gives a different fingerprint when the requirement changes', async () => {
    const a = await observe('/ok');
    const b = await observe('/ok-changed');
    expect(b.fingerprint).not.toBe(a.fingerprint);
  });

  it('is transparent to gzip, so transport encoding is not a content change', async () => {
    const plain = await observe('/ok');
    const zipped = await observe('/gzip');
    expect(zipped.outcome).toBe('content-observed');
    expect(zipped.fingerprint).toBe(plain.fingerprint);
  });

  it('checks a PDF for availability without fingerprinting it', async () => {
    const o = await observe(
      '/pdf',
      policy({ mode: 'availability', expectedContentTypes: ['application/pdf'] }),
    );
    expect(o.outcome).toBe('availability-observed');
    expect(o.fingerprint).toBeUndefined();
  });
});

describe('transport — a PDF read as content', () => {
  const pdfPolicy = policy({ expectedContentTypes: ['application/pdf'] });

  it('hands back the exact bytes, untouched by any text decoding', async () => {
    const result = await observeUrl(`${base}/pdf-binary`, pdfPolicy, deps());
    expect(result.body, 'a PDF must never be decoded as text').toBeUndefined();
    expect(Buffer.from(result.bodyBytes!).equals(PDF_BINARY)).toBe(true);
  });

  it('leaves the body unread when the server says it is not a PDF, and reports the media type', async () => {
    const result = await observeUrl(`${base}/pdf-served-as-html`, pdfPolicy, deps());
    expect(result.bodyBytes).toBeUndefined();
    const o = buildObservation(pdfPolicy, `${base}/pdf-served-as-html`, result, AT);
    expect(o.outcome).toBe('extraction-failed');
    expect(o.diagnostic).toBe('pdf:wrong-media-type:text/html');
    expect(o.fingerprint).toBeUndefined();
  });

  it('refuses a PDF over the byte ceiling before any parser could see it', async () => {
    const result = await observeUrl(`${base}/pdf-huge`, pdfPolicy, deps());
    expect(result.bodyBytes).toBeUndefined();
    const o = buildObservation(pdfPolicy, `${base}/pdf-huge`, result, AT);
    expect(o.outcome).toBe('malformed-response');
    expect(o.diagnostic).toBe('byte-ceiling');
  });
});

describe('transport — redirects', () => {
  it('follows an absolute redirect and records where it ended', async () => {
    const o = await observe('/redirect-once');
    expect(o.outcome).toBe('content-observed');
    expect(o.redirects).toBe(1);
    expect(o.finalUrl).toBe(`${base}/ok`);
  });

  it('resolves a relative Location header against the current URL', async () => {
    const o = await observe('/redirect-relative');
    expect(o.outcome).toBe('content-observed');
    expect(o.finalUrl).toBe(`${base}/ok`);
  });

  it('stops an endless redirect chain at the hop ceiling', async () => {
    const o = await observe('/redirect-loop', policy({ maxRedirects: 3 }));
    expect(o.outcome).toBe('rejected-unsafe-url');
    expect(o.diagnostic).toBe('too-many-redirects');
  });

  it('REFUSES a redirect into the cloud metadata endpoint', async () => {
    /*
     * The case the whole safety layer exists for. The first hop is a trusted, curated URL; the
     * second is written by whoever controls the publisher's server.
     */
    const o = await observe('/redirect-to-metadata');
    expect(o.outcome).toBe('rejected-unsafe-url');
    expect(o.diagnostic).toBe('link-local-or-metadata');
  });

  it('refuses a redirect to a non-HTTP protocol', async () => {
    const o = await observe('/redirect-to-file');
    expect(o.outcome).toBe('rejected-unsafe-url');
    expect(o.diagnostic).toBe('non-https-protocol');
  });

  it('treats a 3xx with no Location as unreachable rather than following nothing', async () => {
    const o = await observe('/redirect-no-location');
    expect(o.outcome).toBe('unreachable');
    expect(o.status).toBe(302);
  });
});

describe('transport — hostile and broken responses', () => {
  it('refuses a decompression bomb at the ceiling, not at the end', async () => {
    /*
     * 40 MB of decoded body arriving as ~40 KB on the wire. `response.text()` would buffer all
     * of it; reading through the stream and counting decoded bytes makes the limit real.
     */
    const o = await observe('/bomb');
    expect(o.outcome).toBe('malformed-response');
    expect(o.diagnostic).toBe('byte-ceiling');
    expect(o.fingerprint).toBeUndefined();
  });

  it('times out on a slow response without hanging the run', async () => {
    const o = await observe('/slow', policy({ timeoutMs: 300 }));
    expect(o.outcome).toBe('timeout');
  });

  it('reports a dropped connection as unreachable', async () => {
    const o = await observe('/hangup');
    expect(o.outcome).toBe('unreachable');
  });

  it('classifies an unexpected media type as unsupported, not as a change', async () => {
    const o = await observe('/image');
    expect(o.outcome).toBe('unsupported-content');
    expect(o.diagnostic).toBe('image/png');
  });

  it('classifies a bot challenge as blocked even though it answered 200', async () => {
    const o = await observe('/challenge');
    expect(o.outcome).toBe('access-blocked');
    expect(o.diagnostic).toBe('bot-challenge');
  });

  it('classifies 403, 410, 429, 503 and 404 distinctly', async () => {
    expect((await observe('/forbidden')).outcome).toBe('access-blocked');
    expect((await observe('/gone')).outcome).toBe('not-found');
    expect((await observe('/throttled')).outcome).toBe('rate-limited');
    expect((await observe('/boom')).outcome).toBe('unreachable');
    expect((await observe('/missing')).outcome).toBe('not-found');
  });
});

describe('transport — what it never does', () => {
  it('sends no cookie and no credential', async () => {
    let seen: Record<string, string | string[] | undefined> = {};
    const probe = createServer((req, res) => {
      seen = req.headers;
      res.writeHead(200, { 'content-type': 'text/html' });
      res.end(html('<p>x</p>'));
    });
    await new Promise<void>((resolve) => probe.listen(0, '127.0.0.1', resolve));
    const address = probe.address();
    const port = typeof address === 'object' && address ? address.port : 0;
    const probeBase = `http://127.0.0.1:${port}`;

    await observeUrl(`${probeBase}/x`, policy(), {
      assessUrl: () => ({ safe: true }),
      assessRedirect: () => ({ safe: true }),
      assessAddress: () => ({ safe: true }),
    });
    await new Promise<void>((resolve) => probe.close(() => resolve()));

    expect(seen.cookie).toBeUndefined();
    expect(seen.authorization).toBeUndefined();
    expect(String(seen['user-agent'])).toMatch(/JusticeCenterID-SourceMonitor/);
    expect(String(seen['user-agent'])).not.toMatch(/Mozilla/);
  });
});
