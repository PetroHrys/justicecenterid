import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  fingerprintPdf,
  hasPdfSignature,
  normalizePdfText,
  PDF_EXTRACTION_OUTCOMES,
  pdfNormalizerVersion,
  pdfObservationOutcome,
  type PdfExtraction,
} from '@/monitoring/pdf';
import { buildObservation, type TransportResult } from '@/monitoring/observe';
import {
  acceptObservation,
  classifyChange,
  emptyBaseline,
  needsReview,
} from '@/monitoring/history';
import { policyFor } from '@/monitoring/policy';
import { OUTCOME_SEVERITY, type MonitoringPolicy } from '@/monitoring/types';
import { mayAutoRenew } from '@/publication/lease';
import type { SourceRecord } from '@/content/types';

/**
 * PDF evidence — the pure semantics.
 *
 * ---------------------------------------------------------------------------
 * WHAT MUST NEVER HAPPEN
 * ---------------------------------------------------------------------------
 * A parser failure read as "unchanged". An empty extraction fingerprinted. A wrong media type
 * trusted because the address ends in .pdf. Text without its anchors accepted as the evidence. A
 * pdf.js upgrade arriving as a content change on every PDF at once. Each is a way this subsystem
 * could lie, and each is asserted here against the functions the runner actually calls.
 */

const OBSERVED_AT = '2026-10-10T00:00:00.000Z';
const EXTRACTOR = 'pdfjs-dist@6.4.299';
const URL_PDF = 'https://example.gov/act.pdf';

const source = (over: Partial<SourceRecord> = {}): SourceRecord => ({
  id: 'pdf-test',
  type: 'legislation',
  title: 'T',
  publisher: 'P',
  url: URL_PDF,
  volatility: 'structural',
  ...over,
});

const SCOPE = {
  mode: 'document' as const,
  version: 1,
  anchors: ['must act independently of'],
};

function pdfPolicy(scope: SourceRecord['evidenceScope'] = SCOPE): MonitoringPolicy {
  return policyFor(source({ evidenceScope: scope }));
}

const extracted = (pageTexts: string[]): PdfExtraction => ({
  outcome: 'text-extracted',
  extractor: EXTRACTOR,
  pages: pageTexts.length,
  characters: pageTexts.join('').length,
  pageTexts,
});

const transport = (over: Partial<TransportResult> = {}): TransportResult => ({
  status: 200,
  contentType: 'application/pdf',
  ...over,
});

const observe = (result: TransportResult, policy = pdfPolicy()) =>
  buildObservation(policy, URL_PDF, result, OBSERVED_AT);

describe('a PDF is read only under a declared scope', () => {
  it('a PDF with a scope is content-monitored and expects a PDF', () => {
    const policy = pdfPolicy();
    expect(policy.mode).toBe('content');
    expect(policy.eligible).toBe(true);
    expect(policy.expectedContentTypes).toEqual(['application/pdf']);
  });

  it('a PDF with no scope stays availability-only, for a reason that is true', () => {
    const policy = policyFor(source());
    expect(policy.mode).toBe('availability');
    expect(policy.limitation).toMatch(/no declared evidence scope/);
  });
});

describe('the signature, not the name', () => {
  it('accepts %PDF- at the very start and nothing else', () => {
    expect(hasPdfSignature(new Uint8Array(Buffer.from('%PDF-1.7\n')))).toBe(true);
    expect(hasPdfSignature(new Uint8Array(Buffer.from(' %PDF-1.7')))).toBe(false);
    expect(hasPdfSignature(new Uint8Array(Buffer.from('<html>')))).toBe(false);
    expect(hasPdfSignature(new Uint8Array(Buffer.from('%PD')))).toBe(false);
  });
});

describe('normalization is deterministic and invents nothing', () => {
  it('composes Unicode to NFC, so a re-save with decomposed accents is not a change', () => {
    const decomposed = 'Policia Judicia\u0301ria';
    expect(normalizePdfText([decomposed])).toBe(normalizePdfText(['Policia Judici\u00E1ria']));
  });

  it('collapses whitespace, including at page boundaries, to one space', () => {
    expect(normalizePdfText(['A  line\nbroken ', '\n second page '])).toBe(
      'A line broken second page',
    );
  });

  it('drops invisible formatting characters and empty pages, and nothing else', () => {
    expect(normalizePdfText(['ab­c​d', '   ', 'e-f'])).toBe('abcd e-f');
  });

  it('the same pages always give the same text and the same fingerprint', () => {
    const pages = ['The Commissioner must act independently of any Minister.'];
    expect(fingerprintPdf(normalizePdfText(pages), EXTRACTOR)).toBe(
      fingerprintPdf(normalizePdfText([...pages]), EXTRACTOR),
    );
  });
});

describe('every way an extraction can end has a name and a severity', () => {
  it('maps each outcome; only text-extracted can become content', () => {
    for (const outcome of PDF_EXTRACTION_OUTCOMES) {
      const mapped = pdfObservationOutcome({ outcome });
      expect(OUTCOME_SEVERITY[mapped.outcome], outcome).toBeDefined();
      if (outcome === 'text-extracted') expect(mapped.outcome).toBe('content-observed');
      else expect(mapped.outcome, outcome).not.toBe('content-observed');
    }
  });

  it('a document-side failure is attention, a tooling failure is inconclusive', () => {
    for (const outcome of [
      'no-text-layer',
      'encrypted',
      'malformed',
      'limit-exceeded',
      'wrong-media-type',
    ] as const) {
      expect(OUTCOME_SEVERITY[pdfObservationOutcome({ outcome }).outcome], outcome).toBe(
        'attention',
      );
    }
    for (const outcome of ['timeout', 'extractor-unavailable', 'extractor-failed'] as const) {
      expect(OUTCOME_SEVERITY[pdfObservationOutcome({ outcome }).outcome], outcome).toBe(
        'inconclusive',
      );
    }
  });
});

describe('observation: what reaches the record', () => {
  it('a server that answers HTML for a PDF address is a wrong media type, and nothing is extracted', () => {
    const o = observe(
      transport({
        contentType: 'text/html; charset=utf-8',
        pdf: extracted(['must act independently of']),
      }),
    );
    expect(o.outcome).toBe('extraction-failed');
    expect(o.diagnostic).toBe('pdf:wrong-media-type:text/html');
    expect(o.fingerprint).toBeUndefined();
  });

  it('a PDF the extractor never ran on is an extractor error, not a document', () => {
    const o = observe(transport());
    expect(o.outcome).toBe('extractor-error');
    expect(o.fingerprint).toBeUndefined();
  });

  it('no failure ever carries a fingerprint or becomes content', () => {
    for (const outcome of PDF_EXTRACTION_OUTCOMES.filter(
      (value) => value !== 'text-extracted',
    )) {
      const o = observe(transport({ pdf: { outcome, extractor: EXTRACTOR } }));
      expect(o.outcome, outcome).not.toBe('content-observed');
      expect(o.fingerprint, outcome).toBeUndefined();
      expect(o.normalizerVersion, outcome).toBeUndefined();
    }
  });

  it('an empty extraction is never fingerprinted, even if it arrives labelled a success', () => {
    const o = observe(transport({ pdf: extracted(['', '   ']) }));
    expect(o.outcome).toBe('evidence-scope-missing');
    expect(o.fingerprint).toBeUndefined();
  });

  it('extracted text with every anchor is content, fingerprinted under the extractor version', () => {
    const o = observe(
      transport({
        pdf: extracted(['The Commissioner must act independently of any Minister.']),
      }),
    );
    expect(o.outcome).toBe('content-observed');
    expect(o.scopeOutcome).toBe('scope-found');
    expect(o.normalizerVersion).toBe('pdf-text-1/pdfjs-dist@6.4.299');
    expect(o.fingerprint).toBe(
      fingerprintPdf('The Commissioner must act independently of any Minister.', EXTRACTOR),
    );
    expect(o.signals?.pageCount).toBe(1);
    expect(o.signals?.title, 'PDF metadata must never be recorded as a title').toBeUndefined();
  });

  it('extracted text WITHOUT an anchor is not the evidence: extraction is not anchoring', () => {
    const o = observe(transport({ pdf: extracted(['A different document entirely.']) }));
    expect(o.outcome).toBe('evidence-scope-missing');
    expect(o.diagnostic).toBe('anchor-missing:anchor');
    expect(o.fingerprint).toBeUndefined();
  });

  it('a body-mode scope means nothing for a PDF and stops rather than being guessed', () => {
    const o = observe(
      transport({ pdf: extracted(['must act independently of']) }),
      pdfPolicy({ mode: 'body', version: 1, anchors: ['must act independently of'] }),
    );
    expect(o.outcome).toBe('evidence-scope-missing');
    expect(o.diagnostic).toBe('unsupported-scope');
  });

  it('the stored observation never contains the extracted text', () => {
    const text = 'The Commissioner must act independently of any Minister. UNIQUE-BODY-MARKER';
    const o = observe(transport({ pdf: extracted([text]) }));
    expect(JSON.stringify(o)).not.toContain('UNIQUE-BODY-MARKER');
  });
});

describe('comparison, review and leases: a failure can never pass for unchanged', () => {
  const good = observe(
    transport({ pdf: extracted(['The Commissioner must act independently of any Minister.']) }),
  );
  const baseline = acceptObservation(emptyBaseline('2026-10-10'), good, '2026-10-10');
  const accepted = baseline.entries['pdf-test']!;

  it('the same text again is unchanged', () => {
    expect(classifyChange(accepted, good).class).toBe('unchanged');
  });

  it('a document that can no longer be read is evidence-unreadable, and goes to a person', () => {
    const failed = observe(transport({ pdf: { outcome: 'encrypted', extractor: EXTRACTOR } }));
    const change = classifyChange(accepted, failed);
    expect(change.class).toBe('evidence-unreadable');
    expect(needsReview(change.class)).toBe(true);
  });

  it('a tooling failure is inconclusive and files no review', () => {
    const failed = observe(transport({ pdf: { outcome: 'timeout' } }));
    const change = classifyChange(accepted, failed);
    expect(change.class).toBe('inconclusive');
    expect(needsReview(change.class)).toBe(false);
  });

  it('a pdf.js upgrade makes observations incomparable, never "changed"', () => {
    const upgraded = observe(
      transport({
        pdf: {
          ...extracted(['The Commissioner must act independently of any Minister.']),
          extractor: 'pdfjs-dist@6.5.0',
        },
      }),
    );
    expect(upgraded.normalizerVersion).toBe(pdfNormalizerVersion('pdfjs-dist@6.5.0'));
    const change = classifyChange(accepted, upgraded);
    expect(change.class).toBe('not-comparable');
    expect(change.comparability).toBe('normalizer-version-differs');
  });

  it('no failure can renew a lease, and no failure can be accepted over good evidence', () => {
    const evidence = {
      sourceId: 'pdf-test',
      fingerprint: accepted.fingerprint,
      normalizerVersion: accepted.normalizerVersion,
      acceptedOn: '2026-10-10',
      volatility: 'structural',
    };
    expect(mayAutoRenew(evidence, good)).toBe(true);
    for (const outcome of PDF_EXTRACTION_OUTCOMES.filter(
      (value) => value !== 'text-extracted',
    )) {
      const failed = observe(transport({ pdf: { outcome, extractor: EXTRACTOR } }));
      expect(mayAutoRenew(evidence, failed), outcome).toBe(false);
      expect(acceptObservation(baseline, failed, '2026-10-11'), outcome).toBe(baseline);
    }
  });
});

describe('the parser never reaches the site', () => {
  function walk(dir: string, found: string[] = []): string[] {
    for (const entry of readdirSync(dir)) {
      const path = join(dir, entry);
      if (statSync(path).isDirectory()) walk(path, found);
      else if (/\.(ts|tsx|mjs|js)$/.test(path)) found.push(path);
    }
    return found;
  }

  it('nothing under src/ imports pdf.js or the extractor', () => {
    /*
     * Every import form: `from '…'`, a bare side-effect `import '…'`, a dynamic `import('…')` and a
     * `require('…')`. The first version matched only `from`, and a mutation proof showed a bare
     * side-effect import of the extractor passing straight through it.
     */
    const forbidden =
      /(?:from|import|require\()\s*\(?\s*['"](?:pdfjs-dist[^'"]*|[^'"]*pdf-extract[^'"]*)['"]/;
    const offenders = walk('src').filter((file) => forbidden.test(readFileSync(file, 'utf8')));
    expect(offenders).toEqual([]);
  });

  it('exactly one file passes pdf.js to a process, and it is the sandboxed parent', () => {
    const importers = walk('scripts').filter((file) =>
      readFileSync(file, 'utf8').includes("'pdfjs-dist/package.json'"),
    );
    expect(importers).toEqual(['scripts/monitoring/pdf-extract.mjs']);
  });
});
