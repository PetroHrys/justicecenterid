import { describe, expect, it } from 'vitest';
import {
  ESBIRKA_LIMITS,
  STATUTE_FRAGMENTS_VERSION,
  parseEditionAddress,
  readStatute,
  requestUrls,
  textOf,
  type StatuteReading,
} from '@/monitoring/esbirka';
import { acceptObservation, classifyChange, emptyBaseline } from '@/monitoring/history';
import { scopeIdentity } from '@/monitoring/surface';
import { mayAutoRenew } from '@/publication/lease';
import type { MonitoringPolicy, Observation } from '@/monitoring/types';

/**
 * Wave 159 — the official Czech statute reader, on synthetic responses shaped like the service's.
 *
 * Every response here is built in the test: an act /sb/2099/7, its edition in force from
 * 2026-07-01, three provisions. Nothing is fetched. The integration file drives the same reader
 * through the real transport.
 *
 * Wave 160: the shapes follow the live service, not an inference about it. Version 1 of the reader
 * was written against inferred shapes and refused every real response: a real fragment's address
 * carries its anchor after the edition (`…/2026-07-01#par_2-odst_2`), and a real history lists the
 * promulgated text and versions that never took effect beside the ones that did.
 */

const EDITION = '/sb/2099/7/2026-07-01';
const ADDRESS = `https://e-sbirka.gov.cz/sbr-cache/dokumenty-sbirky/${encodeURIComponent(EDITION)}`;
const ELI = '/eli/cz/sb/2099/7/2026-07-01/dokument';
const AT = '2026-10-10T09:00:00.000Z';

const policy = (over: Partial<MonitoringPolicy['evidenceScope']> = {}): MonitoringPolicy => ({
  sourceId: 'cz-synthetic',
  eligible: true,
  mode: 'content',
  expectedContentTypes: ['application/json'],
  timeoutMs: 1_000,
  maxBytes: ESBIRKA_LIMITS.maxBytes,
  maxRedirects: 5,
  evidenceScope: {
    mode: 'statute-fragments',
    version: 1,
    provisions: ['par_2'],
    anchors: ['Soudní pitvy provádí poskytovatelé'],
    ...over,
  } as MonitoringPolicy['evidenceScope'],
});

type Frag = Record<string, unknown>;
/* `/norma/par_2/odst_2` → `#par_2-odst_2`, as the service writes a fragment's own address. */
const anchorOf = (path: string) => {
  const inner = path.split('/').filter((s) => s && s !== 'norma' && !s.startsWith('cast_'));
  return inner.length ? `#${inner.join('-')}` : '';
};
const frag = (id: number, path: string, xhtml: string, extra: Frag = {}): Frag => ({
  id,
  eli: `${ELI}${path}`,
  staleUrl: `${EDITION}${anchorOf(path)}`,
  kodTypuFragmentu: 'Odstavec_Dc',
  hloubka: path.split('/').length,
  xhtml,
  jeUcinny: true,
  maKonsolidacniKonflikty: false,
  ...extra,
});

const FRAGMENTS = (): Frag[] => [
  frag(1, '', '', { kodTypuFragmentu: 'Virtual_Document' }),
  frag(10, '/norma/par_1', '§ 1'),
  frag(11, '/norma/par_1/odst_1', '(1) Tento zákon upravuje <i>něco</i> .'),
  frag(20, '/norma/par_2', '§ 2'),
  frag(21, '/norma/par_2/odst_1', '(1) Pitvy jsou soudní , které se provádějí.'),
  frag(
    22,
    '/norma/par_2/odst_2',
    '(2) Soudní pitvy provádí poskytovatelé v oboru soudní lékařství.',
  ),
  frag(30, '/norma/par_2a', '§ 2a'),
  frag(31, '/norma/par_2a/odst_1', '(1) Jiné ustanovení.'),
  /* A footnote, addressed as the live service addresses footnotes. */
  frag(40, '/poznamkypodcarou/ppc_14:2', '14) Poznámka.', {
    staleUrl: `${EDITION}#ppc_14:2`,
    kodTypuFragmentu: 'PPC',
  }),
];

const detail = (status = 'AKTUALNI', over: Frag = {}): Frag => ({
  datumUcinnostiZneniOd: '2026-07-01',
  datumUcinnostiZneniDo: '2026-12-31',
  staleUrl: EDITION,
  typZneni: status,
  zkracenaCitace: 'Zákon č. 7/2099 Sb.',
  uplnaCitace: 'Zákon č. 7/2099 Sb., o něčem',
  novely: [],
  ...over,
});

/* What a real history lists below the versions a test is about: the earlier versions, the first of
 * which never took effect, and the promulgated text under its placeholder date. */
const PAST: Frag[] = [
  {
    staleUrl: '/sb/2099/7/2026-01-01',
    typZneni: 'MINULE',
    datumUcinnostiZneniOd: '2026-01-01',
  },
  {
    staleUrl: '/sb/2099/7/2025-12-01',
    typZneni: 'MINULE_NEUCINNE',
    datumUcinnostiZneniOd: '2025-12-01',
  },
  {
    staleUrl: '/sb/2099/7/0000-00-00',
    typZneni: 'VYHLASENE',
    datumUcinnostiZneniOd: '2025-12-01',
  },
];
const history = (
  entries: Frag[] = [
    { staleUrl: EDITION, typZneni: 'AKTUALNI', datumUcinnostiZneniOd: '2026-07-01' },
  ],
) => ({
  historie: [...entries, ...PAST],
});

const page = (fragments: Frag[], pages = 1) => ({ seznam: fragments, pocetStranek: pages });

const reading = (over: Partial<StatuteReading> = {}): StatuteReading => ({
  detail: detail(),
  history: history(),
  pages: [page(FRAGMENTS())],
  ...over,
});

const observe = (r: StatuteReading = reading(), p = policy()) => readStatute(p, ADDRESS, r, AT);

const asBaseline = (o: Observation) =>
  acceptObservation(emptyBaseline('2026-10-10'), o, '2026-10-10').entries[o.sourceId]!;

const expectNoEvidence = (o: Observation) => {
  expect(o.fingerprint).toBeUndefined();
  expect(o.normalizerVersion).toBeUndefined();
  expect(o.currencyDigest).toBeUndefined();
};

describe('the address names one fixed edition on the service, or nothing', () => {
  it('reads the edition, act and date from the document-service path', () => {
    expect(parseEditionAddress(ADDRESS)).toEqual({
      act: '/sb/2099/7',
      edition: EDITION,
      year: '2099',
      number: '7',
      date: '2026-07-01',
    });
    const urls = requestUrls(parseEditionAddress(ADDRESS)!);
    expect(urls.detail).toBe(ADDRESS);
    expect(urls.history).toBe(
      'https://e-sbirka.gov.cz/sbr-cache/dokumenty-sbirky/%2Fsb%2F2099%2F7/historie',
    );
    expect(urls.page(2)).toBe(`${ADDRESS}/fragmenty?cisloStranky=2`);
  });

  it.each([
    ['another host', ADDRESS.replace('e-sbirka.gov.cz', 'example.org')],
    ['plain http', ADDRESS.replace('https:', 'http:')],
    ['a query', `${ADDRESS}?x=1`],
    [
      'an unencoded path',
      'https://e-sbirka.gov.cz/sbr-cache/dokumenty-sbirky/sb/2099/7/2026-07-01',
    ],
    [
      'the act without an edition',
      `https://e-sbirka.gov.cz/sbr-cache/dokumenty-sbirky/${encodeURIComponent('/sb/2099/7')}`,
    ],
    ['the public page', `https://e-sbirka.gov.cz${EDITION}`],
    ['credentials', ADDRESS.replace('https://', 'https://u:p@')],
  ])('refuses %s', (_label, url) => {
    expect(parseEditionAddress(url)).toBeUndefined();
    const o = readStatute(policy(), url, reading(), AT);
    expect(o.outcome).toBe('extraction-failed');
    expectNoEvidence(o);
  });
});

describe('evidence: the selected provision, in served order', () => {
  it('produces a fingerprint under its own processing version, with currency beside it', () => {
    const o = observe();
    expect(o.outcome).toBe('content-observed');
    expect(o.scopeOutcome).toBe('scope-found');
    expect(o.normalizerVersion).toBe(STATUTE_FRAGMENTS_VERSION);
    expect(o.fingerprint).toMatch(/^[0-9a-f]{64}$/);
    expect(o.currencyDigest).toMatch(/^[0-9a-f]{64}$/);
    expect(o.diagnostic).toBe(
      'esbirka:edition=2026-07-01;status=AKTUALNI;current=2026-07-01;future=0;fragments=3',
    );
  });

  it('a change in the selected provision is detected', () => {
    const changed = FRAGMENTS().map((f) =>
      f.id === 22
        ? { ...f, xhtml: '(2) Soudní pitvy provádí poskytovatelé v oboru patologie.' }
        : f,
    );
    const before = observe();
    const after = observe(
      reading({ pages: [page(changed)] }),
      policy({ anchors: ['Soudní pitvy provádí poskytovatelé'] }),
    );
    expect(after.fingerprint).not.toBe(before.fingerprint);
    expect(classifyChange(asBaseline(before), after).class).toBe('content-differs');
  });

  it('a change outside the selected provision is not', () => {
    const changed = FRAGMENTS().map((f) =>
      f.id === 31 ? { ...f, xhtml: '(1) Úplně jiné ustanovení.' } : f,
    );
    expect(observe(reading({ pages: [page(changed)] })).fingerprint).toBe(
      observe().fingerprint,
    );
  });

  it('property order and metadata the reader does not use change nothing', () => {
    const shuffled = FRAGMENTS().map((f) => {
      const entries = Object.entries(f).reverse();
      return {
        ...Object.fromEntries(entries),
        maKonsolidacniKonflikty: true,
        odkazyZFragmentu: [{ x: 1 }],
      };
    });
    const d = Object.fromEntries(Object.entries(detail()).reverse());
    const o = observe(
      reading({
        detail: { ...d, novely: [{ staleUrl: '/sb/2100/1' }] },
        pages: [page(shuffled)],
      }),
    );
    expect(o.fingerprint).toBe(observe().fingerprint);
  });

  it('a provision selector matches whole segments only: par_2 never reads par_2a', () => {
    const only2a = FRAGMENTS().filter(
      (f) => !String(f.eli).includes('/par_2/') && !String(f.eli).endsWith('/par_2'),
    );
    const o = observe(reading({ pages: [page(only2a)] }));
    expect(o.outcome).toBe('evidence-scope-missing');
    expect(o.diagnostic).toBe('esbirka:provision-missing:par_2');
    expectNoEvidence(o);
  });

  it('a declared anchor that is not in the provision is not found', () => {
    const o = observe(reading(), policy({ anchors: ['text that is not there'] }));
    expect(o.outcome).toBe('evidence-scope-missing');
    expectNoEvidence(o);
  });
});

describe('wrong, partial or malformed responses never produce evidence', () => {
  const cases: [string, StatuteReading][] = [
    [
      'another act named in the detail',
      reading({ detail: detail('AKTUALNI', { zkracenaCitace: 'Zákon č. 8/2099 Sb.' }) }),
    ],
    [
      'another edition in the detail',
      reading({ detail: detail('AKTUALNI', { staleUrl: '/sb/2099/7/2026-01-01' }) }),
    ],
    [
      'a fragment from another edition',
      reading({
        pages: [
          page([
            ...FRAGMENTS(),
            frag(99, '/norma/par_9', 'x', { staleUrl: '/sb/2099/7/2026-01-01' }),
          ]),
        ],
      }),
    ],
    [
      'a fragment from another document',
      reading({
        pages: [
          page([
            ...FRAGMENTS(),
            { ...frag(99, '', 'x'), eli: '/eli/cz/sb/2099/8/2026-07-01/dokument/norma/par_1' },
          ]),
        ],
      }),
    ],
    ['a missing page', reading({ pages: [page(FRAGMENTS(), 2)] })],
    [
      'pages disagreeing about their count',
      reading({ pages: [page(FRAGMENTS().slice(0, 4), 2), page(FRAGMENTS().slice(4), 3)] }),
    ],
    ['a fragment served twice', reading({ pages: [page([...FRAGMENTS(), FRAGMENTS()[5]!])] })],
    [
      'a non-numeric fragment id',
      reading({
        pages: [page([...FRAGMENTS(), { ...frag(1, '/norma/par_9', 'x'), id: '99' }])],
      }),
    ],
    ['a page with no fragment list', reading({ pages: [{ pocetStranek: 1 }] })],
    [
      'more pages than the bound',
      reading({ pages: [page(FRAGMENTS(), ESBIRKA_LIMITS.maxPages + 1)] }),
    ],
    [
      'a history without the cited edition',
      reading({
        history: history([{ staleUrl: '/sb/2099/7/2027-01-01', typZneni: 'AKTUALNI' }]),
      }),
    ],
    [
      'a history of another act',
      reading({
        history: history([
          { staleUrl: EDITION, typZneni: 'AKTUALNI' },
          { staleUrl: '/sb/2099/8/2026-01-01', typZneni: 'MINULE' },
        ]),
      }),
    ],
    [
      'two versions in force at once',
      reading({
        history: history([
          { staleUrl: EDITION, typZneni: 'AKTUALNI' },
          { staleUrl: '/sb/2099/7/2027-01-01', typZneni: 'AKTUALNI' },
        ]),
      }),
    ],
    [
      'a detail and history that disagree about the edition',
      reading({ history: history([{ staleUrl: EDITION, typZneni: 'MINULE' }]) }),
    ],
    ['a body that is not an object', reading({ detail: [] })],
    [
      'a fragment anchored in another edition',
      reading({
        pages: [
          page([
            ...FRAGMENTS(),
            frag(99, '/norma/par_9', 'x', { staleUrl: '/sb/2099/7/2026-01-01#par_9' }),
          ]),
        ],
      }),
    ],
    [
      'a fragment address with something other than an anchor after the edition',
      reading({
        pages: [
          page([...FRAGMENTS(), frag(99, '/norma/par_9', 'x', { staleUrl: `${EDITION}x` })]),
        ],
      }),
    ],
    [
      'a fragment anchor that is not a plain identifier',
      reading({
        pages: [
          page([
            ...FRAGMENTS(),
            frag(99, '/norma/par_9', 'x', { staleUrl: `${EDITION}#par 9/../x` }),
          ]),
        ],
      }),
    ],
    [
      'a fragment with no address of its own',
      reading({
        pages: [page([...FRAGMENTS(), frag(99, '/norma/par_9', 'x', { staleUrl: undefined })])],
      }),
    ],
    [
      'a kind of version the publisher does not list',
      reading({
        history: history([
          { staleUrl: EDITION, typZneni: 'AKTUALNI' },
          { staleUrl: '/sb/2099/7/2025-06-01', typZneni: 'ZRUSENE' },
        ]),
      }),
    ],
    [
      'two current versions of different kinds',
      reading({
        history: history([
          { staleUrl: EDITION, typZneni: 'AKTUALNI' },
          { staleUrl: '/sb/2099/7/2027-01-01', typZneni: 'AKTUALNI_CASTECNE_UCINNE' },
        ]),
      }),
    ],
  ];
  it.each(cases)('%s', (_label, r) => {
    const o = observe(r);
    expect(['extraction-failed', 'evidence-scope-missing']).toContain(o.outcome);
    expectNoEvidence(o);
  });

  it('a provision whose fragments are not contiguous is refused rather than stitched', () => {
    const split = [...FRAGMENTS()];
    split.splice(5, 0, frag(25, '/norma/par_3', '§ 3'));
    const o = observe(reading({ pages: [page(split)] }));
    expect(o.diagnostic).toBe('esbirka:provision-not-contiguous:par_2');
    expectNoEvidence(o);
  });

  it('two pages are read in page order and keep the statute order across the boundary', () => {
    const all = FRAGMENTS();
    const two = observe(reading({ pages: [page(all.slice(0, 5), 2), page(all.slice(5), 2)] }));
    expect(two.fingerprint).toBe(observe().fingerprint);
    const swapped = observe(
      reading({ pages: [page(all.slice(5), 2), page(all.slice(0, 5), 2)] }),
    );
    expect(swapped.fingerprint).not.toBe(observe().fingerprint);
  });
});

describe('currency: the fixed edition, and what has replaced it or is listed to', () => {
  it('a successor in force is a currency change of the same edition, never a content change', () => {
    const before = observe();
    const after = observe(
      reading({
        detail: detail('MINULE'),
        history: history([
          {
            staleUrl: '/sb/2099/7/2027-01-01',
            typZneni: 'AKTUALNI',
            datumUcinnostiZneniOd: '2027-01-01',
          },
          { staleUrl: EDITION, typZneni: 'MINULE', datumUcinnostiZneniOd: '2026-07-01' },
        ]),
      }),
    );
    expect(after.outcome).toBe('content-observed');
    expect(after.fingerprint).toBe(before.fingerprint);
    expect(after.currencyDigest).not.toBe(before.currencyDigest);
    expect(classifyChange(asBaseline(before), after).class).toBe('currency-changed');
    expect(after.diagnostic).toContain('status=MINULE;current=2027-01-01');
  });

  it('a newly listed future version changes the currency too', () => {
    const after = observe(
      reading({
        history: history([
          {
            staleUrl: '/sb/2099/7/2028-01-01',
            typZneni: 'BUDOUCI',
            datumUcinnostiZneniOd: '2028-01-01',
          },
          { staleUrl: EDITION, typZneni: 'AKTUALNI', datumUcinnostiZneniOd: '2026-07-01' },
        ]),
      }),
    );
    expect(after.fingerprint).toBe(observe().fingerprint);
    expect(after.currencyDigest).not.toBe(observe().currencyDigest);
    expect(after.currencyEffects).toBe(1);
  });

  it('a prospective edition is not presented as operative', () => {
    const o = observe(
      reading({
        detail: detail('BUDOUCI'),
        history: history([{ staleUrl: EDITION, typZneni: 'BUDOUCI' }]),
      }),
    );
    expect(o.outcome).toBe('evidence-scope-missing');
    expect(o.diagnostic).toBe('esbirka:prospective-edition');
    expectNoEvidence(o);
  });

  it('every kind of version the publisher lists is understood', () => {
    const o = observe(
      reading({
        history: history([
          { staleUrl: '/sb/2099/7/3000-01-17', typZneni: 'BUDOUCI' },
          { staleUrl: EDITION, typZneni: 'AKTUALNI', datumUcinnostiZneniOd: '2026-07-01' },
          { staleUrl: '/sb/2099/7/2025-11-01', typZneni: 'MINULE_CASTECNE_UCINNE' },
        ]),
      }),
    );
    expect(o.outcome).toBe('content-observed');
    expect(o.diagnostic).toContain('status=AKTUALNI;current=2026-07-01;future=1');
  });

  it('a future version listed without a date still changes the currency', () => {
    const undated = observe(
      reading({
        history: history([
          { staleUrl: '/sb/2099/7/3000-01-17', typZneni: 'BUDOUCI' },
          { staleUrl: EDITION, typZneni: 'AKTUALNI', datumUcinnostiZneniOd: '2026-07-01' },
        ]),
      }),
    );
    expect(undated.fingerprint).toBe(observe().fingerprint);
    expect(undated.currencyDigest).not.toBe(observe().currencyDigest);
    expect(undated.currencyEffects).toBe(1);
  });

  it.each([
    ['AKTUALNI_CASTECNE_UCINNE', 'content-observed', undefined],
    ['MINULE_CASTECNE_UCINNE', 'content-observed', undefined],
    ['AKTUALNI_NEUCINNE', 'evidence-scope-missing', 'esbirka:prospective-edition'],
    [
      'MINULE_NEUCINNE',
      'evidence-scope-missing',
      'esbirka:edition-without-effect:MINULE_NEUCINNE',
    ],
    ['VYHLASENE', 'evidence-scope-missing', 'esbirka:edition-without-effect:VYHLASENE'],
  ])('a cited edition of kind %s: %s', (kind, outcome, diagnostic) => {
    const o = observe(
      reading({
        detail: detail(kind),
        history: history([{ staleUrl: EDITION, typZneni: kind }]),
      }),
    );
    expect(o.outcome).toBe(outcome);
    if (diagnostic) {
      expect(o.diagnostic).toBe(diagnostic);
      expectNoEvidence(o);
    } else {
      expect(o.fingerprint).toBe(observe().fingerprint);
    }
  });

  it('a provision the service marks not in force is not presented as operative', () => {
    const notYet = FRAGMENTS().map((f) => (f.id === 22 ? { ...f, jeUcinny: false } : f));
    const o = observe(reading({ pages: [page(notYet)] }));
    expect(o.outcome).toBe('evidence-scope-missing');
    expect(o.diagnostic).toBe('esbirka:provision-not-in-force:par_2');
    expectNoEvidence(o);
  });
});

describe('leases', () => {
  const accepted = (o: Observation) => ({
    sourceId: o.sourceId,
    fingerprint: o.fingerprint,
    normalizerVersion: o.normalizerVersion,
    currencyDigest: o.currencyDigest,
    acceptedOn: '2026-10-10',
    volatility: 'structural',
  });

  it('an identical observation may renew; a failure or a currency change may not', () => {
    const good = observe();
    expect(mayAutoRenew(accepted(good), good)).toBe(true);
    const failedRead = observe(reading({ pages: [page(FRAGMENTS(), 2)] }));
    expect(mayAutoRenew(accepted(good), failedRead)).toBe(false);
    const successor = observe(
      reading({
        detail: detail('MINULE'),
        history: history([
          { staleUrl: '/sb/2099/7/2027-01-01', typZneni: 'AKTUALNI' },
          { staleUrl: EDITION, typZneni: 'MINULE' },
        ]),
      }),
    );
    expect(mayAutoRenew(accepted(good), successor)).toBe(false);
  });
});

describe('text and identity', () => {
  it('removes markup, decodes entities and closes the service’s punctuation spaces', () => {
    expect(
      textOf(
        '(5) Soudní&nbsp;pitvy <b>provádí</b> poskytovatelé , a &#x10D;&#269; &amp; ( x ).',
      ),
    ).toBe('(5) Soudní pitvy provádí poskytovatelé, a čč & (x).');
    expect(textOf(undefined)).toBe('');
    expect(textOf('<script>alert(1)</script>ok')).toBe('alert(1) ok');
  });

  it('provisions are part of the scope identity, and every earlier identity is unchanged', () => {
    expect(
      scopeIdentity({
        mode: 'statute-fragments',
        version: 1,
        anchors: ['a'],
        provisions: ['par_2', 'par_1'],
      }),
    ).toBe('statute-fragments/1/a/provisions=par_2,par_1');
    expect(scopeIdentity({ mode: 'document', version: 1, anchors: ['a'] })).toBe(
      'document/1/a',
    );
  });
});
