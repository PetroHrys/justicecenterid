import { describe, expect, it } from 'vitest';
import { buildObservation } from '@/monitoring/observe';
import {
  acceptObservation,
  classifyChange,
  emptyBaseline,
  needsReview,
} from '@/monitoring/history';
import { policyFor } from '@/monitoring/policy';
import { scopeIdentity } from '@/monitoring/surface';
import { mayAutoRenew } from '@/publication/lease';
import type { SourceRecord } from '@/content/types';
import type { Observation } from '@/monitoring/types';
import { buildClml, CITATION, type ClmlSpec } from './clml-fixtures';

/**
 * Wave 134 — ten controlled scenarios for a legislation source read through the provision model.
 *
 * Each scenario accepts one synthetic document, observes a second, and asserts what the monitor
 * says about the pair: the change class, whether a person is asked to look, whether anything
 * revokes, and whether a lease may renew. Nothing is fetched; every document is built by
 * clml-fixtures.ts.
 */

const XML = `${CITATION}/data.xml`;

function source(over: Partial<SourceRecord> = {}): SourceRecord {
  return {
    id: 'example-act-s24',
    type: 'legislation',
    title: 'Example Act 1999, s 24',
    publisher: 'Example publisher',
    url: CITATION,
    observationUrl: XML,
    observationUrlReason: 'The same provision in the publisher’s own structured format.',
    verifiedOn: '2026-10-10',
    verificationMethod: 'content-confirmed',
    volatility: 'structural',
    monitored: true,
    evidenceScope: {
      mode: 'provision',
      version: 2,
      anchors: ['A constable may arrest without a warrant'],
      extent: 'E+W',
    },
    ...over,
  } as unknown as SourceRecord;
}

function observe(
  spec: ClmlSpec | string,
  over: { contentType?: string; finalUrl?: string; src?: SourceRecord } = {},
): Observation {
  const body = typeof spec === 'string' ? spec : buildClml(spec);
  return buildObservation(
    policyFor(over.src ?? source()),
    XML,
    {
      status: 200,
      contentType: over.contentType ?? 'application/xml;charset=utf-8',
      body,
      finalUrl: over.finalUrl ?? XML,
      redirects: over.finalUrl ? 1 : 0,
    },
    '2026-10-10T00:00:00.000Z',
  );
}

const PENDING = { id: 'key-1', provisions: 's. 24(1)(b)', type: 'word substituted' };
const ACCEPTED: ClmlSpec = {
  extent: 'E+W',
  effects: [PENDING, { id: 'key-9', provisions: 's. 64' }],
};

function compare(next: Observation, base: ClmlSpec = ACCEPTED) {
  const baseline = acceptObservation(emptyBaseline('2026-10-10'), observe(base), '2026-10-10');
  const accepted = baseline.entries['example-act-s24']!;
  const change = classifyChange(accepted, next);
  const renew = mayAutoRenew(
    {
      sourceId: accepted.sourceId,
      fingerprint: accepted.fingerprint,
      normalizerVersion: accepted.normalizerVersion,
      currencyDigest: accepted.currencyDigest,
      acceptedOn: accepted.acceptedOn,
      volatility: 'structural',
    },
    next,
  );
  return { change: change.class, review: needsReview(change.class), renew, next };
}

/** The classes the publication manifest revokes on (scripts/publication/generate-manifest.mjs). */
const REVOKING = new Set([
  'content-differs',
  'content-and-destination-differ',
  'destination-changed',
  'not-comparable',
]);

describe('Wave 134 — ten scenarios', () => {
  it('1. pending effects listed in another order, re-numbered and re-stamped: unchanged', () => {
    const r = compare(
      observe({
        extent: 'E+W',
        effects: [
          { id: 'key-9', provisions: 's. 64', row: 7, modified: '2027-02-02T00:00:00Z' },
          { ...PENDING, row: 3, modified: '2027-02-02T00:00:00Z' },
        ],
        modified: '2027-02-02',
      }),
    );
    expect(r.change).toBe('unchanged');
    expect(r.review).toBe(false);
    expect(r.renew).toBe(true);
  });

  it('2. an operative change to the words: content-differs, reviewed and revoking', () => {
    const r = compare(
      observe({
        ...ACCEPTED,
        paras: [
          'A constable may arrest without a warrant anyone who is about to commit a serious offence.',
        ],
      }),
    );
    expect(r.change).toBe('content-differs');
    expect(r.review).toBe(true);
    expect(REVOKING.has(r.change)).toBe(true);
    expect(r.renew).toBe(false);
  });

  it('3. a change of extent: the declared extent is not found, and a person is asked', () => {
    const r = compare(observe({ ...ACCEPTED, extent: 'E+W+S' }));
    expect(r.next.outcome).toBe('evidence-scope-missing');
    expect(r.next.diagnostic).toBe('clml:extent-differs:E+W+S');
    expect(r.change).toBe('evidence-scope-missing');
    expect(r.review).toBe(true);
    expect(r.renew).toBe(false);
    /* Without a declared extent the extent is still evidence: the fingerprint moves. */
    const undeclared = source({
      evidenceScope: {
        mode: 'provision',
        version: 2,
        anchors: ['A constable may arrest without a warrant'],
      },
    } as Partial<SourceRecord>);
    const base = acceptObservation(
      emptyBaseline('2026-10-10'),
      observe(ACCEPTED, { src: undeclared }),
      '2026-10-10',
    );
    expect(
      classifyChange(
        base.entries['example-act-s24'],
        observe({ ...ACCEPTED, extent: 'E+W+S' }, { src: undeclared }),
      ).class,
    ).toBe('content-differs');
  });

  it('4. a pending effect added to the provision: currency-changed, reviewed, not revoking, no renewal', () => {
    const r = compare(
      observe({
        ...ACCEPTED,
        effects: [...ACCEPTED.effects!, { id: 'key-2', provisions: 's. 24(2)' }],
      }),
    );
    expect(r.change).toBe('currency-changed');
    expect(r.review).toBe(true);
    expect(REVOKING.has(r.change)).toBe(false);
    expect(r.renew).toBe(false);
  });

  it('5. a pending effect withdrawn: currency-changed', () => {
    const r = compare(
      observe({ extent: 'E+W', effects: [{ id: 'key-9', provisions: 's. 64' }] }),
    );
    expect(r.change).toBe('currency-changed');
    expect(r.renew).toBe(false);
  });

  it('6. a pending effect applied: the words change and the effect leaves the list — content-differs', () => {
    const r = compare(
      observe({
        extent: 'E+W',
        effects: [{ id: 'key-9', provisions: 's. 64' }],
        paras: [
          'A constable may arrest without a warrant anyone who is in the course of committing an offence.',
          'The power is exercisable only if the constable has reasonable grounds for believing it necessary.',
        ],
      }),
    );
    expect(r.change).toBe('content-differs');
    expect(r.review).toBe(true);
  });

  it('7. the provision repealed: a scope not found, said to be a repeal', () => {
    const r = compare(observe({ ...ACCEPTED, repealed: true }));
    expect(r.next.outcome).toBe('evidence-scope-missing');
    expect(r.next.diagnostic).toBe('clml:repealed');
    expect(r.next.fingerprint).toBeUndefined();
    expect(r.change).toBe('evidence-scope-missing');
    expect(r.renew).toBe(false);
  });

  it('8. a prospective provision coming into force: content-differs, because status is evidence', () => {
    const base: ClmlSpec = { ...ACCEPTED, status: 'Prospective', match: 'false' };
    expect(observe(base).diagnostic).toMatch(/status=Prospective/);
    const r = compare(observe(ACCEPTED), base);
    expect(r.change).toBe('content-differs');
    expect(r.review).toBe(true);
  });

  it('9. the provision missing from the document: a scope not found, never unchanged', () => {
    const r = compare(
      observe({
        ...ACCEPTED,
        documentUri: 'http://www.example-legislation.test/ukpga/1999/1/section/25',
      }),
    );
    expect(r.next.outcome).toBe('evidence-scope-missing');
    expect(r.next.diagnostic).toBe('clml:provision-missing');
    expect(r.change).toBe('evidence-scope-missing');
    expect(r.renew).toBe(false);
  });

  it('10. a malformed response: unreadable evidence, never unchanged, never accepted', () => {
    for (const [body, type, diagnostic] of [
      ['<Legislation><Body>', 'application/xml', 'clml:malformed'],
      [
        '<html><body>Service unavailable</body></html>',
        'text/html',
        'clml:wrong-media-type:text/html',
      ],
    ] as const) {
      const next = observe(body, { contentType: type });
      const r = compare(next);
      expect(next.outcome).toBe('extraction-failed');
      expect(next.diagnostic).toBe(diagnostic);
      expect(r.change).toBe('evidence-unreadable');
      expect(r.review).toBe(true);
      expect(r.renew).toBe(false);
      const baseline = acceptObservation(
        emptyBaseline('2026-10-10'),
        observe(ACCEPTED),
        '2026-10-10',
      );
      expect(acceptObservation(baseline, next, '2026-10-11')).toBe(baseline);
    }
  });

  it('11. the alternate no longer equivalent: refused before a fetch, or caught when it answers', () => {
    /* At policy time: a target on another host fails the route gate, and nothing is fetched. */
    const elsewhere = policyFor(
      source({ observationUrl: 'https://mirror.example.org/s24.xml' } as Partial<SourceRecord>),
    );
    expect(elsewhere.mode).toBe('manual-only');
    expect(elsewhere.eligible).toBe(false);
    expect(elsewhere.limitation).toMatch(/host-transition/);
    /* At run time: the route answers from somewhere else — not unchanged, and no renewal. */
    const moved = compare(observe(ACCEPTED, { finalUrl: `${CITATION}/enacted/data.xml` }));
    expect(moved.change).toBe('destination-changed');
    expect(REVOKING.has(moved.change)).toBe(true);
    expect(moved.renew).toBe(false);
    /* Or it answers with a different document: the cited provision is not in it. */
    expect(
      observe({
        ...ACCEPTED,
        documentUri: 'http://www.example-legislation.test/ukpga/1999/2/section/24',
      }).diagnostic,
    ).toBe('clml:provision-missing');
  });
});

describe('the declared extent is part of what the scope promises', () => {
  it('is in the scope identity when declared, and absent from identities that never had one', () => {
    expect(
      scopeIdentity({ mode: 'provision', version: 2, anchors: ['a'], extent: 'N.I.' }),
    ).toBe('provision/2/a/extent=N.I.');
    expect(scopeIdentity({ mode: 'document', version: 1, anchors: ['a'] })).toBe(
      'document/1/a',
    );
  });
});
