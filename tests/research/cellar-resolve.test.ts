import { describe, expect, it } from 'vitest';
import {
  ALLOWED_HOSTS,
  ENGLISH_CONCEPT,
  FORMAT_PREFERENCE,
  MAX_BYTES,
  MAX_ELEMENTS,
  assertNoDoctype,
  assertSafeUrl,
  classifyResponse,
  projectNotice,
  selectEnglishExpression,
  selectLatestConsolidation,
  selectManifestation,
} from '../../scripts/research/cellar-resolve.mjs';

/**
 * Wave 97 — the CELEX resolver, tested against fixtures rather than the network.
 *
 * ---------------------------------------------------------------------------
 * WHY THESE FIXTURES ARE TINY AND HAND-WRITTEN
 * ---------------------------------------------------------------------------
 * The real notices are 17 MB and 33 MB. Committing either would put a legal corpus in the
 * repository, which the delivery rules forbid, and would make these tests a download rather than
 * a check. Every fixture below is the smallest shape that exercises one decision.
 *
 * No test here touches the network. The resolver is research tooling; the site never imports it,
 * and no deterministic gate on this platform may require live internet.
 *
 * ---------------------------------------------------------------------------
 * WHAT IS ACTUALLY BEING GUARDED
 * ---------------------------------------------------------------------------
 * Four ways to be wrong, all of which a plausible implementation makes:
 *
 *   1. Reading a language off a URL. For Regulation (EU) 2016/399 the English expression is Cellar
 *      item `.0006`; `.0001` is Bulgarian. "Take the first item" is right by accident sometimes.
 *   2. Treating HTTP 202 with an empty body as a served document. EUR-Lex answers that way, and a
 *      check for 4xx/5xx records it as success.
 *   3. Sorting consolidations and taking the last, which selects a consolidated SEGMENT rather
 *      than the consolidated act. This resolver did exactly that in its first draft.
 *   4. Parsing untrusted XML with entity expansion enabled.
 */

const NS = `xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#" xmlns:cdm="http://publications.europa.eu/ontology/cdm#"`;

/** Three expressions, in the order Cellar lists them: Bulgarian first, English third. */
const WORK_NOTICE = `<rdf:RDF ${NS}>
  <rdf:Description rdf:about="http://publications.europa.eu/resource/celex/32016R0399">
    <cdm:work_has_expression rdf:resource="http://publications.europa.eu/resource/oj/X.BUL"/>
    <cdm:work_has_expression rdf:resource="http://publications.europa.eu/resource/oj/X.DEU"/>
    <cdm:work_has_expression rdf:resource="http://publications.europa.eu/resource/oj/X.ENG"/>
  </rdf:Description>
</rdf:RDF>`;

const BULGARIAN_EXPRESSION = `<rdf:RDF ${NS}>
  <rdf:Description rdf:about="http://publications.europa.eu/resource/cellar/abc.0001">
    <cdm:expression_uses_language rdf:resource="http://publications.europa.eu/resource/authority/language/BUL"/>
    <cdm:expression_manifested_by_manifestation rdf:resource="http://publications.europa.eu/resource/cellar/abc.0001.03"/>
  </rdf:Description>
</rdf:RDF>`;

const ENGLISH_EXPRESSION = `<rdf:RDF ${NS}>
  <rdf:Description rdf:about="http://publications.europa.eu/resource/cellar/abc.0006">
    <cdm:expression_uses_language rdf:resource="${ENGLISH_CONCEPT}"/>
    <cdm:expression_title>Regulation (EU) 2016/399 … (Schengen Borders Code) (codification)</cdm:expression_title>
    <cdm:expression_manifested_by_manifestation rdf:resource="http://publications.europa.eu/resource/cellar/abc.0006.03"/>
  </rdf:Description>
</rdf:RDF>`;

describe('Wave 97 — language comes from metadata, never from a URL', () => {
  it('selects the English expression by its authority-list concept', () => {
    expect(
      selectEnglishExpression(projectNotice(ENGLISH_EXPRESSION, ['expression_uses_language'])),
    ).toBe('http://publications.europa.eu/resource/cellar/abc.0006');
  });

  it('refuses an expression that is not English, however its URL is spelled', () => {
    /*
     * The fixture's subject ends `.0001` — the first Cellar item, and the one a "take the first"
     * resolver would pick. It is Bulgarian. Nothing about the URL is consulted.
     */
    expect(
      selectEnglishExpression(
        projectNotice(BULGARIAN_EXPRESSION, ['expression_uses_language']),
      ),
      'a non-English expression was accepted',
    ).toBeUndefined();
  });

  it('refuses to guess when no expression declares English', () => {
    expect(selectEnglishExpression([])).toBeUndefined();
  });

  it('does not treat a .ENG suffix as proof of language', () => {
    /*
     * A notice whose subject URL says ENG while its metadata says German. The suffix is used only
     * to decide which expression to ASK first; it is never the answer.
     */
    const lying = `<rdf:RDF ${NS}>
      <rdf:Description rdf:about="http://publications.europa.eu/resource/oj/X.ENG">
        <cdm:expression_uses_language rdf:resource="http://publications.europa.eu/resource/authority/language/DEU"/>
      </rdf:Description>
    </rdf:RDF>`;
    expect(
      selectEnglishExpression(projectNotice(lying, ['expression_uses_language'])),
      'the URL suffix was trusted over the metadata',
    ).toBeUndefined();
  });

  it('reads every expression the work lists, so ordering cannot change the answer', () => {
    const rows = projectNotice(WORK_NOTICE, ['work_has_expression']);
    expect(rows).toHaveLength(3);
    expect(rows.map((r: { value: string }) => r.value)).toContain(
      'http://publications.europa.eu/resource/oj/X.ENG',
    );
  });
});

describe('Wave 97 — a 202 with an empty body is not a document', () => {
  it('classifies the EUR-Lex empty acceptance distinctly from success', () => {
    expect(classifyResponse({ status: 202, bytes: 0 })).toBe('accepted-empty');
  });

  it('classifies each access outcome as its own thing', () => {
    /*
     * The brief's list, kept apart. Collapsing a guessed 404 into "refusal" would record a wrong
     * path as a publisher's decision, which this programme has done before and paid for.
     */
    expect(classifyResponse({ status: 200, bytes: 10 })).toBe('served');
    expect(classifyResponse({ status: 200, bytes: 0 })).toBe('empty-body');
    expect(classifyResponse({ status: 303, bytes: 0 })).toBe('redirect');
    expect(classifyResponse({ status: 403, bytes: 99 })).toBe('refused');
    expect(classifyResponse({ status: 404, bytes: 99 })).toBe('not-found');
    expect(classifyResponse({ status: 406, bytes: 99 })).toBe('unsupported-negotiation');
    expect(classifyResponse({ status: 400, bytes: 99 })).toBe('unsupported-negotiation');
    expect(classifyResponse({ status: 500, bytes: 99 })).toBe('error');
  });

  it('refuses a body whose content type is not the one the metadata chose', () => {
    /*
     * Manifestation substitution: the graph said XHTML and the server sent something else. A
     * resolver that accepts it publishes a citation whose URL does not serve what was read.
     */
    expect(
      classifyResponse({
        status: 200,
        bytes: 5000,
        contentType: 'text/html;charset=UTF-8',
        expectType: 'application/xhtml+xml',
      }),
    ).toBe('content-type-mismatch');
    expect(
      classifyResponse({
        status: 200,
        bytes: 5000,
        contentType: 'application/xhtml+xml;charset=UTF-8',
        expectType: 'application/xhtml+xml',
      }),
    ).toBe('served');
  });
});

describe('Wave 97 — a consolidated segment is not the consolidated act', () => {
  const VALUES = [
    'http://publications.europa.eu/resource/consolidation/2016R0399%2F20240710',
    'http://publications.europa.eu/resource/consolidation/2016R0399%2F20240710_0050010',
    'http://publications.europa.eu/resource/consolidation/2016R0399%2F20251012',
    'http://publications.europa.eu/resource/consolidation/2016R0399%2F20251012_0060010',
    'http://publications.europa.eu/resource/consolidation/2016R0399%2F20251012_0060020',
    'http://publications.europa.eu/resource/celex/02006R0562-20160412',
  ];

  it('selects the latest whole act and never a segment of it', () => {
    /*
     * The bug this function was written to fix. Sorting these and taking the last yields
     * `..._0060020`, a segment, whose expressions are not the act's — and the resolver then
     * reported "no English expression" for an act that plainly has one.
     */
    expect(selectLatestConsolidation(VALUES)).toBe(
      'http://publications.europa.eu/resource/consolidation/2016R0399%2F20251012',
    );
  });

  it('ignores plain CELEX entries that are not consolidations', () => {
    expect(
      selectLatestConsolidation(['http://publications.europa.eu/resource/celex/32016R0399']),
    ).toBeUndefined();
  });

  it('orders by the date in the identifier rather than by string order', () => {
    const out = selectLatestConsolidation([
      'http://publications.europa.eu/resource/consolidation/X%2F20251012',
      'http://publications.europa.eu/resource/consolidation/X%2F20240710',
    ]);
    expect(out).toContain('20251012');
  });
});

describe('Wave 97 — format is chosen by declared type, not by order', () => {
  it('prefers a text-bearing representation over PDF', () => {
    const chosen = selectManifestation([
      { uri: 'a', type: 'pdfa1a', mimeType: 'application/pdf' },
      { uri: 'b', type: 'xhtml', mimeType: 'application/xhtml+xml' },
      { uri: 'c', type: 'fmx4', mimeType: 'application/xml' },
    ]);
    expect(chosen.type).toBe('xhtml');
  });

  it('falls back to PDF only when nothing structured exists', () => {
    const chosen = selectManifestation([
      { uri: 'a', type: 'pdfa1a', mimeType: 'application/pdf' },
    ]);
    expect(chosen.type).toBe('pdfa1a');
  });

  it('returns nothing rather than guessing an unknown format', () => {
    expect(
      selectManifestation([{ uri: 'a', type: 'zip', mimeType: 'application/zip' }]),
    ).toBeUndefined();
  });

  it('keeps PDF last in the preference order', () => {
    expect(FORMAT_PREFERENCE.indexOf('xhtml')).toBeLessThan(
      FORMAT_PREFERENCE.indexOf('pdfa1a'),
    );
  });
});

describe('Wave 97 — the parser refuses what it should not parse', () => {
  it('refuses a document declaring a DTD before parsing it', () => {
    /*
     * The XXE and billion-laughs defence, and deliberately a refusal rather than a sanitisation.
     * A legitimate Cellar notice never carries a DOCTYPE, so one that does is either not what was
     * asked for or is hostile — and neither is worth parsing.
     */
    const hostile = `<!DOCTYPE rdf:RDF [<!ENTITY xxe SYSTEM "file:///etc/passwd">]><rdf:RDF ${NS}></rdf:RDF>`;
    expect(() => assertNoDoctype(hostile)).toThrow(/DTD or entity/);
    expect(() => projectNotice(hostile, ['work_has_expression'])).toThrow(/DTD or entity/);
  });

  it('refuses a bare entity declaration too', () => {
    expect(() => assertNoDoctype('<!ENTITY lol "ha">')).toThrow(/DTD or entity/);
  });

  it('decodes only the five predefined entities', () => {
    const notice = `<rdf:RDF ${NS}><rdf:Description rdf:about="s"><cdm:expression_title>A &amp; B &lt;C&gt;</cdm:expression_title></rdf:Description></rdf:RDF>`;
    const rows = projectNotice(notice, ['expression_title']);
    expect(rows).toHaveLength(1);
    expect(rows[0]?.value).toBe('A & B <C>');
  });

  it('has a bounded element budget and byte cap', () => {
    expect(MAX_ELEMENTS).toBeGreaterThan(0);
    expect(MAX_BYTES).toBeGreaterThan(0);
    expect(MAX_BYTES).toBeLessThanOrEqual(64 * 1024 * 1024);
  });

  it('ignores predicates it was not asked for', () => {
    const rows = projectNotice(ENGLISH_EXPRESSION, ['expression_uses_language']);
    expect(
      rows.every((r: { predicate: string }) => r.predicate === 'expression_uses_language'),
    ).toBe(true);
  });
});

describe('Wave 97 — the resolver cannot be pointed somewhere else', () => {
  it('accepts only allowlisted publisher hosts', () => {
    expect(() =>
      assertSafeUrl('https://publications.europa.eu/resource/celex/32016R0399'),
    ).not.toThrow();
    expect(() => assertSafeUrl('https://eur-lex.europa.eu/eli/reg/2016/399/oj')).not.toThrow();
  });

  it('refuses a lookalike host that merely ends with the publisher name', () => {
    /*
     * `publications.europa.eu.evil.test` contains the allowlisted string. Matching by substring
     * rather than by hostname boundary is how an allowlist becomes decorative.
     */
    expect(() => assertSafeUrl('https://publications.europa.eu.evil.test/x')).toThrow(
      /not allowlisted/,
    );
  });

  it('refuses private, loopback and metadata addresses', () => {
    for (const url of [
      'http://127.0.0.1/x',
      'http://localhost/x',
      'http://169.254.169.254/latest/meta-data/',
      'http://10.0.0.1/x',
      'http://[::1]/x',
    ]) {
      expect(() => assertSafeUrl(url), `${url} was accepted`).toThrow(/not allowlisted/);
    }
  });

  it('refuses non-http schemes', () => {
    for (const url of [
      'file:///etc/passwd',
      'ftp://publications.europa.eu/x',
      'data:text/html,x',
    ]) {
      expect(() => assertSafeUrl(url), `${url} was accepted`).toThrow();
    }
  });

  it('refuses credentials embedded in a URL', () => {
    expect(() => assertSafeUrl('https://user:pass@publications.europa.eu/x')).toThrow(
      /credentials/,
    );
  });

  it('keeps the allowlist to publisher hosts only', () => {
    expect(ALLOWED_HOSTS).toEqual(['publications.europa.eu', 'eur-lex.europa.eu']);
  });
});
