import { createServer, type Server } from 'node:http';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { observeUrl } from '../../scripts/monitoring/fetch.mjs';
import { observeStatute } from '../../scripts/monitoring/esbirka-observe.mjs';
import { assessAddress, assessRedirect, assessUrl } from '@/monitoring/url-safety';
import { ESBIRKA_LIMITS } from '@/monitoring/esbirka';
import type { MonitoringPolicy, Observation } from '@/monitoring/types';

/**
 * Wave 159 — the statute reader through the real transport, against a loopback server.
 *
 * The production address checks are left exactly as they are: the observation address is the
 * official one, and only the transport the test supplies maps each official request onto the
 * loopback server. That proves the requests the reader makes, how many, and in what order — and
 * that every failure of the service ends without evidence.
 */

const EDITION = '/sb/2099/7/2026-07-01';
const OFFICIAL = 'https://e-sbirka.gov.cz/sbr-cache/dokumenty-sbirky/';
const ADDRESS = `${OFFICIAL}${encodeURIComponent(EDITION)}`;
const ELI = '/eli/cz/sb/2099/7/2026-07-01/dokument';
const AT = '2026-10-10T09:00:00.000Z';

let server: Server;
let base = '';
let hits: string[] = [];
let mode = 'ok';

/* Shaped as the live service shapes them (Wave 160): a fragment's own address carries its anchor. */
const frag = (id: number, path: string, anchor: string, xhtml: string) => ({
  id,
  eli: `${ELI}${path}`,
  staleUrl: `${EDITION}${anchor}`,
  xhtml,
  jeUcinny: true,
});
const PAGES = [
  [frag(1, '', '', ''), frag(20, '/norma/par_2', '#par_2', '§ 2')],
  [
    frag(
      22,
      '/norma/par_2/odst_2',
      '#par_2-odst_2',
      '(2) Soudní pitvy provádí poskytovatelé v oboru soudní lékařství.',
    ),
  ],
];

beforeAll(async () => {
  server = createServer((req, res) => {
    const url = new URL(req.url ?? '/', 'http://127.0.0.1');
    hits.push(`${url.pathname}${url.search}`);
    const json = (body: unknown, type = 'application/json') => {
      res.writeHead(200, { 'content-type': type });
      res.end(typeof body === 'string' ? body : JSON.stringify(body));
    };
    const rest = decodeURIComponent(url.pathname.replace('/sbr-cache/dokumenty-sbirky/', ''));
    if (rest === EDITION) {
      if (mode === 'html') return json('<html>not json</html>', 'text/html');
      if (mode === 'latin1') return json('{}', 'application/json; charset=iso-8859-1');
      return json({
        staleUrl: EDITION,
        typZneni: 'AKTUALNI',
        zkracenaCitace: 'Zákon č. 7/2099 Sb.',
      });
    }
    if (rest === '/sb/2099/7/historie') {
      return json({
        historie: [
          { staleUrl: EDITION, typZneni: 'AKTUALNI', datumUcinnostiZneniOd: '2026-07-01' },
          { staleUrl: '/sb/2099/7/2026-01-01', typZneni: 'MINULE_NEUCINNE' },
          { staleUrl: '/sb/2099/7/0000-00-00', typZneni: 'VYHLASENE' },
        ],
      });
    }
    if (rest === `${EDITION}/fragmenty`) {
      const n = Number(url.searchParams.get('cisloStranky'));
      if (mode === 'error' && n === 1) {
        res.writeHead(500, { 'content-type': 'application/json' });
        return res.end('{}');
      }
      if (mode === 'malformed' && n === 1) return json('{"seznam": [', 'application/json');
      if (mode === 'large' && n === 1)
        return json({ seznam: [], pocetStranek: 2, pad: 'x'.repeat(9000) });
      const pages = mode === 'too-many' ? ESBIRKA_LIMITS.maxPages + 3 : PAGES.length;
      return json({ seznam: PAGES[n] ?? [], pocetStranek: pages });
    }
    res.writeHead(404, { 'content-type': 'application/json' });
    res.end('{}');
  });
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', () => resolve()));
  const address = server.address();
  base = `http://127.0.0.1:${typeof address === 'object' && address ? address.port : 0}`;
});

afterAll(async () => {
  await new Promise<void>((resolve) => server.close(() => resolve()));
});

beforeEach(() => {
  hits = [];
  mode = 'ok';
});

const deps = {
  assessUrl: (url: string) => (url.startsWith(base) ? { safe: true } : assessUrl(url)),
  assessRedirect: (target: string, hops: number, max: number) =>
    target.startsWith(base) && hops < max ? { safe: true } : assessRedirect(target, hops, max),
  assessAddress: (address: string) =>
    address === '127.0.0.1' || address === '::1' ? { safe: true } : assessAddress(address),
};

/* Every official request, and only an official request, is sent to the loopback server. */
const transport = (url: string, p: MonitoringPolicy) => {
  if (!url.startsWith(OFFICIAL))
    throw new Error(`the reader asked for a non-official URL: ${url}`);
  return observeUrl(url.replace('https://e-sbirka.gov.cz', base), p, deps);
};

const policy = (over: Partial<MonitoringPolicy> = {}): MonitoringPolicy => ({
  sourceId: 'cz-synthetic',
  eligible: true,
  mode: 'content',
  expectedContentTypes: ['application/json'],
  timeoutMs: 2_000,
  maxBytes: ESBIRKA_LIMITS.maxBytes,
  maxRedirects: 3,
  evidenceScope: {
    mode: 'statute-fragments',
    version: 1,
    provisions: ['par_2'],
    anchors: ['Soudní pitvy provádí poskytovatelé'],
  },
  ...over,
});

/* The runner passes the shell's clock; a frozen one keeps the test deterministic. */
const observe = (p = policy()): Promise<Observation> =>
  observeStatute(ADDRESS, p, transport, AT, () => 0) as Promise<Observation>;

describe('the statute reader through the real transport', () => {
  it('reads the detail, the history and every page, in that order, and nothing else', async () => {
    const o = await observe();
    expect(o.outcome).toBe('content-observed');
    expect(o.fingerprint).toMatch(/^[0-9a-f]{64}$/);
    expect(hits).toEqual([
      `/sbr-cache/dokumenty-sbirky/${encodeURIComponent(EDITION)}`,
      `/sbr-cache/dokumenty-sbirky/${encodeURIComponent('/sb/2099/7')}/historie`,
      `/sbr-cache/dokumenty-sbirky/${encodeURIComponent(EDITION)}/fragmenty?cisloStranky=0`,
      `/sbr-cache/dokumenty-sbirky/${encodeURIComponent(EDITION)}/fragmenty?cisloStranky=1`,
    ]);
  });

  it.each([
    ['an HTML answer where JSON belongs', 'html', 'extraction-failed'],
    ['a JSON body declared in a legacy charset', 'latin1', 'malformed-response'],
    ['a server error on the second page', 'error', undefined],
    ['a truncated JSON page', 'malformed', 'malformed-response'],
  ])('%s ends without evidence', async (_label, m, outcome) => {
    mode = m;
    const o = await observe();
    if (outcome) expect(o.outcome).toBe(outcome);
    expect(o.outcome).not.toBe('content-observed');
    expect(o.fingerprint).toBeUndefined();
    expect(o.currencyDigest).toBeUndefined();
  });

  it('a page over the byte ceiling is refused before it is parsed', async () => {
    mode = 'large';
    const o = await observe(policy({ maxBytes: 4096 }));
    expect(o.outcome).toBe('malformed-response');
    expect(o.diagnostic).toBe('esbirka:page-1:byte-ceiling');
    expect(o.fingerprint).toBeUndefined();
  });

  it('a page count over the bound makes no further requests', async () => {
    mode = 'too-many';
    const o = await observe();
    expect(o.outcome).toBe('extraction-failed');
    expect(o.diagnostic).toBe('esbirka:too-many-pages');
    expect(hits).toHaveLength(3);
  });

  it('JSON is not read for a policy that does not expect it', async () => {
    const r = await observeUrl(
      `${base}/sbr-cache/dokumenty-sbirky/${encodeURIComponent(EDITION)}`,
      policy({ expectedContentTypes: ['text/html'] }),
      deps,
    );
    expect(r.status).toBe(200);
    expect(r.body).toBeUndefined();
  });
});
