import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  CLML_LIMITS,
  CLML_MODEL_VERSION,
  currencyDigest,
  effectRelevance,
  parseXml,
  provisionFingerprint,
  provisionLabel,
  readProvisionDocument,
  type ProvisionReading,
} from '@/monitoring/clml';
import { buildObservation } from '@/monitoring/observe';
import {
  acceptObservation,
  classifyChange,
  emptyBaseline,
  needsReview,
  validateBaseline,
} from '@/monitoring/history';
import { normalizeScoped } from '@/monitoring/normalize';
import { policyFor } from '@/monitoring/policy';
import { mayAutoRenew } from '@/publication/lease';
import type { SourceRecord } from '@/content/types';
import type { MonitoringPolicy } from '@/monitoring/types';
import { buildClml, CITATION, CLML_NS } from './clml-fixtures';

/**
 * Wave 133 — the provision model.
 *
 * Every document here is built in the test by clml-fixtures.ts; nothing is fetched and no
 * publisher's text is committed. The decision these tests hold is
 * docs/research/wave-133-legislation-evidence-model.md.
 */

const read = (xml: string, citation = CITATION): ProvisionReading => {
  const result = readProvisionDocument(xml, citation);
  if (!result.ok) throw new Error(`expected a reading, got ${result.failure}`);
  return result.reading;
};

const failureOf = (xml: string, citation = CITATION) => {
  const result = readProvisionDocument(xml, citation);
  return result.ok ? 'read' : result.failure;
};

describe('the parser refuses what it must', () => {
  it('refuses a DOCTYPE, so no entity can ever be declared or expanded', () => {
    const laughs =
      '<?xml version="1.0"?><!DOCTYPE lolz [<!ENTITY lol "lol"><!ENTITY lol2 "&lol;&lol;&lol;&lol;">]><Legislation xmlns="' +
      CLML_NS +
      '">&lol2;</Legislation>';
    expect(parseXml(laughs)).toEqual({ ok: false, failure: 'doctype' });
    expect(
      failureOf(buildClml({ prologue: '<!DOCTYPE Legislation SYSTEM "file:///etc/passwd">' })),
    ).toBe('doctype');
  });

  it('refuses an entity it does not know and a bare ampersand, and decodes only the predefined five and numeric references', () => {
    expect(parseXml(`<a>&nbsp;</a>`)).toEqual({ ok: false, failure: 'malformed' });
    expect(parseXml(`<a>Smith & Sons</a>`)).toEqual({ ok: false, failure: 'malformed' });
    const ok = parseXml(`<a b="&quot;x&quot;">&lt;&amp;&gt;&#65;&#x42;&apos;</a>`);
    expect(ok.ok && ok.root.children[0]).toBe(`<&>AB'`);
    expect(ok.ok && ok.root.attrs.b).toBe('"x"');
  });

  it('refuses structure that is not XML', () => {
    for (const bad of [
      '<a><b></a></b>',
      '<a>',
      'text before <a/>',
      '<a/><b/>',
      '<a b="1" b="2"/>',
      '<a b=1/>',
      '<a><!-- unterminated</a>',
      '',
    ]) {
      expect(parseXml(bad), bad).toEqual({ ok: false, failure: 'malformed' });
    }
  });

  it('stops at its depth, element and attribute limits with a named failure', () => {
    const deep =
      '<a>'.repeat(CLML_LIMITS.maxDepth + 1) + '</a>'.repeat(CLML_LIMITS.maxDepth + 1);
    expect(parseXml(deep)).toEqual({ ok: false, failure: 'too-deep' });
    const many = `<a>${'<b/>'.repeat(CLML_LIMITS.maxElements)}</a>`;
    expect(parseXml(many)).toEqual({ ok: false, failure: 'too-many-elements' });
    const attrs = Array.from(
      { length: CLML_LIMITS.maxAttributes + 1 },
      (_, k) => `x${k}="1"`,
    ).join(' ');
    expect(parseXml(`<a ${attrs}/>`)).toEqual({ ok: false, failure: 'too-many-attributes' });
  });

  it('reads attribute values that contain the characters a tag ends with', () => {
    const parsed = parseXml(`<a title="1 > 0" other='"q"'>x</a>`);
    expect(parsed.ok && parsed.root.attrs.title).toBe('1 > 0');
    expect(parsed.ok && parsed.root.attrs.other).toBe('"q"');
  });
});

describe('the provision is found by identity', () => {
  it('reads the cited provision whatever the scheme of its DocumentURI', () => {
    const reading = read(buildClml());
    expect(reading.text).toContain('A constable may arrest without a warrant');
    expect(reading.text.startsWith('Arrest without warrant: constables 24 1 A constable')).toBe(
      true,
    );
  });

  it('a document for a different provision is missing, not a reading of the wrong text', () => {
    expect(
      failureOf(
        buildClml({
          documentUri: 'http://www.example-legislation.test/ukpga/1999/1/section/25',
        }),
      ),
    ).toBe('provision-missing');
  });

  it('a document that is not CLML is not read at all', () => {
    expect(
      failureOf(buildClml({ rootOpen: '<Legislation xmlns="http://example.org/other">' })),
    ).toBe('not-clml');
    expect(failureOf(buildClml({ rootOpen: '<html>' }))).toBe('not-clml');
  });

  it('leaves annotation references and the commentary out of the evidence', () => {
    const reading = read(buildClml());
    expect(reading.text).not.toContain('Words substituted by an amending Act');
    /*
     * Where the publisher puts a reference: often inside a sentence, against the words an
     * amendment touched. It contributes nothing to the text — not even a space, which would break
     * an anchor that runs across it. (A mutation proof found the first version of this test only
     * placed references where an extra space is invisible.)
     */
    const inline = buildClml().replace(
      'about to commit an offence.',
      'about to commit an offence<CommentaryRef Ref="c7"/>.',
    );
    expect(read(inline).text).toContain('about to commit an offence.');
  });

  it('keeps inline elements inside the sentence and separates blocks', () => {
    const xml = buildClml().replace(
      'anyone who is about to commit an offence.',
      'anyone who is about to commit an <Emphasis>offence</Emphasis>.',
    );
    expect(read(xml).text).toContain('about to commit an offence.');
  });
});

describe('the facts around the text', () => {
  it('reads the nearest extent outwards, the in-force status, and the edition', () => {
    expect(read(buildClml({ extent: 'E+W' })).extent).toBe('E+W');
    expect(read(buildClml({ partExtent: 'E+W+S+N.I.' })).extent).toBe('E+W+S+N.I.');
    expect(read(buildClml({ extent: 'N.I.', partExtent: 'E+W+S+N.I.' })).extent).toBe('N.I.');
    const prospective = read(buildClml({ status: 'Prospective', match: 'false' }));
    expect(prospective.status).toBe('Prospective');
    expect(prospective.match).toBe('false');
    expect(read(buildClml()).edition).toBe('revised');
    expect(read(buildClml({ edition: 'final' })).edition).toBe('final');
  });

  it('recognises a repealed provision by the dots that replace its words', () => {
    expect(read(buildClml({ repealed: true })).repealed).toBe(true);
    expect(read(buildClml()).repealed).toBe(false);
  });
});

describe('evidence and currency are separate', () => {
  const base = { extent: 'E+W' };

  it('the fingerprint moves with text, extent, status and edition', () => {
    const fp = provisionFingerprint(read(buildClml(base)));
    expect(
      provisionFingerprint(read(buildClml({ ...base, paras: ['Different words.'] }))),
    ).not.toBe(fp);
    expect(provisionFingerprint(read(buildClml({ extent: 'E+W+S' })))).not.toBe(fp);
    expect(provisionFingerprint(read(buildClml({ ...base, status: 'Prospective' })))).not.toBe(
      fp,
    );
    expect(provisionFingerprint(read(buildClml({ ...base, edition: 'final' })))).not.toBe(fp);
  });

  it('the fingerprint does not move with pending effects or the publisher’s own metadata', () => {
    const fp = provisionFingerprint(read(buildClml(base)));
    expect(
      provisionFingerprint(
        read(
          buildClml({
            ...base,
            modified: '2027-01-01',
            effects: [{ id: 'e1', provisions: 's. 24(1)' }],
          }),
        ),
      ),
    ).toBe(fp);
  });

  it('the currency signal moves with effects on the provision, and not with Row or Modified', () => {
    const effect = { id: 'e1', provisions: 's. 24(1)(b)', inForce: [{ prospective: true }] };
    const one = currencyDigest(read(buildClml({ effects: [effect] })));
    expect(currencyDigest(read(buildClml()))).not.toBe(one);
    expect(
      currencyDigest(
        read(
          buildClml({ effects: [{ ...effect, row: 900, modified: '2027-03-03T00:00:00Z' }] }),
        ),
      ),
    ).toBe(one);
    expect(
      currencyDigest(
        read(
          buildClml({
            effects: [{ ...effect, inForce: [{ date: '2027-01-01', applied: false }] }],
          }),
        ),
      ),
    ).not.toBe(one);
  });

  it('effects on other provisions are counted, reported and kept out of the signal', () => {
    const reading = read(
      buildClml({
        effects: [
          { id: 'mine', provisions: 's. 24(1)(b)' },
          { id: 'next', provisions: 's. 24A' },
          { id: 'far', provisions: 's. 64A(1B)(cb)' },
          { id: 'sch', provisions: 'Sch. 1A para. 21A' },
        ],
      }),
    );
    expect(reading.currencyEffects).toHaveLength(1);
    expect(reading.otherEffects).toBe(3);
    expect(currencyDigest(reading)).toBe(
      currencyDigest(read(buildClml({ effects: [{ id: 'mine', provisions: 's. 24(1)(b)' }] }))),
    );
  });

  it('an effect over the ceiling is reported, not truncated', () => {
    const effects = Array.from({ length: CLML_LIMITS.maxEffects + 1 }, (_, k) => ({
      id: `e${k}`,
      provisions: 's. 99',
    }));
    expect(failureOf(buildClml({ effects }))).toBe('effects-limit');
  }, 30_000);
});

describe('which effects concern the provision', () => {
  const s24 = provisionLabel(CITATION);
  const cases: [string | undefined, string][] = [
    ['s. 24', 'provision'],
    ['s. 24(1)(b)', 'provision'],
    ['s. 24A', 'other'],
    ['s. 240', 'other'],
    ['ss. 23-25', 'provision'],
    ['ss. 20-23', 'other'],
    ['ss. 23, 24', 'provision'],
    ['s. 50(3)(c) and word', 'other'],
    ['s. 53B-53D and cross-heading', 'other'],
    ['Pt. 3', 'container'],
    ['Pt. 4', 'other'],
    ['Act', 'container'],
    ['', 'container'],
    [undefined, 'container'],
    ['Sch. 1A para. 21A', 'other'],
    ['specified provisions', 'unclassified'],
  ];
  for (const [provisions, expected] of cases) {
    it(`${JSON.stringify(provisions)} → ${expected}`, () => {
      expect(effectRelevance(provisions, s24, '3')).toBe(expected);
    });
  }

  it('reads the provision from the citation, and gives up honestly on a shape it does not know', () => {
    expect(provisionLabel(CITATION)).toEqual({ kind: 'section', number: '24' });
    expect(provisionLabel('https://x.test/uksi/2020/1/regulation/5')).toEqual({
      kind: 'regulation',
      number: '5',
    });
    expect(provisionLabel('https://x.test/ukpga/1999/1/schedule/2')).toBeUndefined();
    expect(effectRelevance('s. 24', undefined, undefined)).toBe('unclassified');
  });

  it('reads the containing Part from a Roman or an Arabic number', () => {
    expect(
      read(buildClml({ effects: [{ id: 'p', provisions: 'Pt. 3' }] })).currencyEffects,
    ).toHaveLength(1);
    expect(
      read(buildClml({ part: 'Part 3', effects: [{ id: 'p', provisions: 'Pt. 3' }] }))
        .currencyEffects,
    ).toHaveLength(1);
    expect(read(buildClml({ effects: [{ id: 'p', provisions: 'Pt. 4' }] })).otherEffects).toBe(
      1,
    );
  });
});

/* -------------------------------------------------------------------------- */
/* Observation, comparison, acceptance, lease                                   */
/* -------------------------------------------------------------------------- */

const source = {
  id: 'example-act-s24',
  type: 'legislation',
  title: 'Example Act 1999, s 24',
  publisher: 'Example publisher',
  url: CITATION,
  observationUrl: `${CITATION}/data.xml`,
  observationUrlReason:
    'The same provision in the publisher’s own structured format, linked from the cited page.',
  verifiedOn: '2026-10-10',
  verificationMethod: 'content-confirmed',
  volatility: 'structural',
  monitored: true,
  evidenceScope: {
    mode: 'provision',
    version: 1,
    anchors: ['A constable may arrest without a warrant'],
  },
} as unknown as SourceRecord;

const policy = (): MonitoringPolicy => policyFor(source);
const observe = (body: string | undefined, contentType = 'application/xml;charset=utf-8') =>
  buildObservation(
    policy(),
    `${CITATION}/data.xml`,
    { status: 200, contentType, body, finalUrl: `${CITATION}/data.xml`, redirects: 0 },
    '2026-10-10T00:00:00.000Z',
  );

describe('observing a provision', () => {
  it('the policy reads it for content as XML, decided by the scope and not by the host', () => {
    const p = policy();
    expect(p.mode).toBe('content');
    expect(p.expectedContentTypes).toEqual(['application/xml', 'text/xml']);
    expect(p.target?.observationUrl).toBe(`${CITATION}/data.xml`);
  });

  it('a clean reading carries a fingerprint, the model version and a currency signal', () => {
    const o = observe(buildClml({ effects: [{ id: 'e', provisions: 's. 24(2)' }] }));
    expect(o.outcome).toBe('content-observed');
    expect(o.scopeOutcome).toBe('scope-found');
    expect(o.fingerprint).toMatch(/^[0-9a-f]{64}$/);
    expect(o.normalizerVersion).toBe(CLML_MODEL_VERSION);
    expect(o.currencyDigest).toMatch(/^[0-9a-f]{64}$/);
    expect(o.currencyEffects).toBe(1);
    expect(o.diagnostic).toBe('clml:edition=revised;extent=unknown;status=in-force;pending=1');
  });

  it('every failure is explicit, and none carries a fingerprint', () => {
    const cases: [string | undefined, string, string, string][] = [
      [
        '<html><body>Not found</body></html>',
        'text/html',
        'extraction-failed',
        'clml:wrong-media-type:text/html',
      ],
      ['<Legislation', 'application/xml', 'extraction-failed', 'clml:malformed'],
      [
        buildClml({ prologue: '<!DOCTYPE x>' }),
        'application/xml',
        'extraction-failed',
        'clml:doctype',
      ],
      [
        buildClml({
          documentUri: 'http://www.example-legislation.test/ukpga/1999/1/section/99',
        }),
        'application/xml',
        'evidence-scope-missing',
        'clml:provision-missing',
      ],
      [
        buildClml({ repealed: true }),
        'application/xml',
        'evidence-scope-missing',
        'clml:repealed',
      ],
      [
        buildClml({ paras: ['Entirely other words.'] }),
        'application/xml',
        'evidence-scope-missing',
        'anchor-missing:anchor',
      ],
    ];
    for (const [body, type, outcome, diagnostic] of cases) {
      const o = observe(body, type);
      expect(o.outcome, diagnostic).toBe(outcome);
      expect(o.diagnostic).toBe(diagnostic);
      expect(o.fingerprint, `${diagnostic} carried a fingerprint`).toBeUndefined();
      expect(o.currencyDigest, `${diagnostic} carried a currency signal`).toBeUndefined();
    }
  });

  it('the HTML normalizer refuses the provision mode rather than reading an HTML region under it', () => {
    expect(
      normalizeScoped(
        '<main>A constable may arrest without a warrant</main>',
        source.evidenceScope,
      ).outcome,
    ).toBe('unsupported-scope');
  });
});

describe('comparing provisions', () => {
  const accepted = () =>
    acceptObservation(emptyBaseline('2026-10-10'), observe(buildClml()), '2026-10-10').entries[
      source.id
    ]!;

  it('accepts the currency signal into the baseline beside the fingerprint, and validates it', () => {
    const entry = accepted();
    expect(entry.currencyDigest).toMatch(/^[0-9a-f]{64}$/);
    expect(entry.normalizerVersion).toBe(CLML_MODEL_VERSION);
    const bad = {
      schema: 1,
      updatedOn: '2026-10-10',
      entries: { [source.id]: { ...entry, currencyDigest: 'nope' } },
    };
    expect(validateBaseline(bad).map((p) => p.problem)).toContain('not a sha256 digest');
  });

  it('a new pending effect is currency-changed: reviewed, never unchanged, and no lease renews on it', () => {
    const now = observe(buildClml({ effects: [{ id: 'new', provisions: 's. 24(1)' }] }));
    const change = classifyChange(accepted(), now);
    expect(change.class).toBe('currency-changed');
    expect(needsReview(change.class)).toBe(true);
    expect(
      mayAutoRenew(
        {
          sourceId: source.id,
          fingerprint: accepted().fingerprint,
          normalizerVersion: CLML_MODEL_VERSION,
          currencyDigest: accepted().currencyDigest,
          acceptedOn: '2026-10-10',
          volatility: 'structural',
        },
        now,
      ),
    ).toBe(false);
  });

  it('an effect on another provision changes nothing', () => {
    const now = observe(buildClml({ effects: [{ id: 'far', provisions: 's. 64' }] }));
    expect(classifyChange(accepted(), now).class).toBe('unchanged');
  });

  it('currency-changed does not revoke', () => {
    const manifest = readFileSync('scripts/publication/generate-manifest.mjs', 'utf8');
    const table = manifest.slice(
      manifest.indexOf('const REVOKING = {'),
      manifest.indexOf('};', manifest.indexOf('const REVOKING = {')),
    );
    expect(table).not.toMatch(/currency-changed/);
  });

  it('an operative change to the text is content-differs', () => {
    const now = observe(
      buildClml({
        paras: [
          'A constable may arrest without a warrant anyone who is about to commit a serious offence.',
        ],
      }),
    );
    expect(classifyChange(accepted(), now).class).toBe('content-differs');
  });
});

describe('the model stays on the server', () => {
  function walk(dir: string): string[] {
    return readdirSync(dir).flatMap((name) => {
      const path = join(dir, name);
      return statSync(path).isDirectory() ? walk(path) : [path];
    });
  }

  it('nothing outside src/monitoring imports it', () => {
    const offenders = walk('src')
      .filter((file) => !file.startsWith(join('src', 'monitoring')))
      .filter((file) =>
        /(?:from|import|require\()\s*\(?\s*['"][^'"]*\bclml['"]/.test(
          readFileSync(file, 'utf8'),
        ),
      );
    expect(offenders).toEqual([]);
  });
});
