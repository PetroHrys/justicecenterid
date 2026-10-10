import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import {
  DEFAULT_LIMITS,
  extractPdf,
  locatePdfjs,
  sandboxArgs,
} from '../../scripts/monitoring/pdf-extract.mjs';
import { normalizePdfText, PDF_LIMITS } from '@/monitoring/pdf';
import { buildPdf, htmlBytes, truncatedPdf } from './pdf-fixtures';

/**
 * The PDF extractor, end to end: a real child process, the real pdf.js, the real sandbox flags.
 *
 * ---------------------------------------------------------------------------
 * WHAT THIS PROVES THAT THE PURE TESTS CANNOT
 * ---------------------------------------------------------------------------
 * That the parent really kills a child that never answers, really discards a child that answers
 * nonsense, really refuses a child that floods its result channel — and that the flags it starts
 * the child with really stop a file read, a file write, a process spawn and code generation. Each
 * of those is a property of a process boundary, and a unit test of a function cannot see one.
 *
 * Every document here is synthetic, built byte by byte in tests/monitoring/pdf-fixtures.ts. No
 * official PDF is committed and none is fetched.
 */

const fixture = (name: string) =>
  fileURLToPath(new URL(`../fixtures/pdf-extractor/${name}`, import.meta.url));

const TWO_PAGES = buildPdf({
  pages: [
    ['The Commissioner must act independently of any Minister.', 'Section 16 applies.'],
    ['A second page carries the rest of the provision.'],
  ],
  info: { Title: 'METADATA-TITLE-NEVER-EVIDENCE', Author: 'METADATA-AUTHOR' },
  annotation: 'ANNOTATION-TEXT-NEVER-EVIDENCE',
});

describe('extraction succeeds, deterministically, and reads only page text', () => {
  it('extracts the text of every page, with the extractor identity', async () => {
    const result = await extractPdf(TWO_PAGES);
    expect(result.outcome).toBe('text-extracted');
    expect(result.extractor).toMatch(/^pdfjs-dist@6\.4\.299$/);
    expect(result.pages).toBe(2);
    const text = normalizePdfText(result.pageTexts ?? []);
    expect(text).toContain('The Commissioner must act independently of any Minister.');
    expect(text).toContain('A second page carries the rest of the provision.');
  });

  it('gives byte-identical text on a second extraction of the same bytes', async () => {
    const [first, second] = [await extractPdf(TWO_PAGES), await extractPdf(TWO_PAGES)];
    expect(second.pageTexts).toEqual(first.pageTexts);
  });

  it('never lets document metadata or annotations reach the text', async () => {
    const text = normalizePdfText((await extractPdf(TWO_PAGES)).pageTexts ?? []);
    expect(text).not.toContain('METADATA-TITLE');
    expect(text).not.toContain('METADATA-AUTHOR');
    expect(text).not.toContain('ANNOTATION-TEXT');
  });
});

describe('every failure is named, and none of them carries text', () => {
  it('a document with no text layer is no-text-layer, not an empty success', async () => {
    const scanned = buildPdf({ pages: [[], []], drawShapes: true });
    const result = await extractPdf(scanned);
    expect(result.outcome).toBe('no-text-layer');
    expect(result.pageTexts).toBeUndefined();
  });

  it('an encrypted document is encrypted', async () => {
    const result = await extractPdf(buildPdf({ pages: [['secret']], encrypted: true }));
    expect(result.outcome).toBe('encrypted');
    expect(result.pageTexts).toBeUndefined();
  });

  it('a structure cut off half-way is malformed', async () => {
    const result = await extractPdf(truncatedPdf());
    expect(result.outcome).toBe('malformed');
    expect(result.pageTexts).toBeUndefined();
  });

  it('bytes that are not a PDF are refused on the signature, before pdf.js sees them', async () => {
    const result = await extractPdf(htmlBytes());
    expect(result.outcome).toBe('malformed');
    expect(result.detail).toBe('signature');
  });

  it('too many pages is limit-exceeded, and nothing is read', async () => {
    const result = await extractPdf(TWO_PAGES, { limits: { maxPages: 1 } });
    expect(result.outcome).toBe('limit-exceeded');
    expect(result.detail).toBe('pages');
    expect(result.pageTexts).toBeUndefined();
  });

  it('too many characters is limit-exceeded, not a truncated reading', async () => {
    const result = await extractPdf(TWO_PAGES, { limits: { maxCharacters: 20 } });
    expect(result.outcome).toBe('limit-exceeded');
    expect(result.detail).toBe('characters');
    expect(result.pageTexts).toBeUndefined();
  });

  it('too many bytes on the pipe is limit-exceeded', async () => {
    const result = await extractPdf(TWO_PAGES, { limits: { maxBytes: 64 } });
    expect(result.outcome).toBe('limit-exceeded');
    expect(result.detail).toBe('bytes');
  });

  it('a Node without the permission model never starts the parser', async () => {
    const result = await extractPdf(TWO_PAGES, { allowedFlags: new Set<string>() });
    expect(result.outcome).toBe('extractor-unavailable');
  });
});

describe('the parent, not the parser, decides when it is over', () => {
  it('kills a child that never answers, at the deadline, and reports a timeout', async () => {
    const started = Date.now();
    const result = await extractPdf(TWO_PAGES, {
      childScript: fixture('never-answers.mjs'),
      limits: { deadlineMs: 400 },
    });
    expect(result.outcome).toBe('timeout');
    expect(Date.now() - started, 'the deadline was not enforced').toBeLessThan(5_000);
  });

  it('kills the REAL extractor when the deadline is shorter than the parse', async () => {
    const result = await extractPdf(TWO_PAGES, { limits: { deadlineMs: 1 } });
    expect(result.outcome).toBe('timeout');
  });

  it('a child that dies is extractor-failed, never a result', async () => {
    const result = await extractPdf(TWO_PAGES, { childScript: fixture('crashes.mjs') });
    expect(result.outcome).toBe('extractor-failed');
    expect(result.detail).toBe('exit:70');
  });

  it('a child that answers nonsense is extractor-failed, never a partial reading', async () => {
    const result = await extractPdf(TWO_PAGES, { childScript: fixture('answers-garbage.mjs') });
    expect(result.outcome).toBe('extractor-failed');
    expect(result.detail).toBe('protocol');
    expect(result.pageTexts).toBeUndefined();
  });

  it('a child that floods its result channel is killed and reported', async () => {
    const result = await extractPdf(TWO_PAGES, {
      childScript: fixture('floods.mjs'),
      limits: { maxCharacters: 1_000 },
    });
    expect(result.outcome).toBe('limit-exceeded');
    expect(result.detail).toBe('output');
  });
});

describe('the sandbox the real flags build', () => {
  it('refuses a file read, a file write, a process spawn and code generation, and has no environment', async () => {
    const pdfjs = locatePdfjs();
    expect(pdfjs, 'pdf.js is not installed').toBeDefined();
    const probe = fixture('probe.mjs');
    const answer = await new Promise<string>((resolve, reject) => {
      const child = spawn(
        process.execPath,
        [
          ...sandboxArgs({ packageDir: pdfjs!.packageDir, childScript: probe, heapMb: 64 }),
          probe,
        ],
        {
          stdio: ['pipe', 'ignore', 'ignore', 'pipe'],
          env: {} as NodeJS.ProcessEnv,
          cwd: pdfjs!.packageDir,
        },
      );
      let out = '';
      (child.stdio[3] as NodeJS.ReadableStream).on('data', (chunk) => (out += chunk));
      child.on('error', reject);
      child.on('close', () => resolve(out));
      child.stdin!.end();
    });
    const results = JSON.parse(JSON.parse(answer).detail) as Record<string, string>;
    expect(results.read, 'the child read a file outside the package').toMatch(
      /^denied:ERR_ACCESS_DENIED/,
    );
    expect(results.write, 'the child wrote a file').toMatch(/^denied:ERR_ACCESS_DENIED/);
    expect(results.spawn, 'the child started a process').toMatch(/^denied:ERR_ACCESS_DENIED/);
    expect(results.codegen, 'the child generated code from a string').toMatch(
      /^denied:EvalError/,
    );
    /*
     * Nothing inherited. macOS's CoreFoundation adds one locale key to every process it starts,
     * whatever the parent passed; that is the operating system, not inheritance, and it carries
     * no credential. Every other key would have come from this process — tokens included.
     */
    const inherited = results
      .envKeys!.split(',')
      .filter((key) => key && key !== '__CF_USER_TEXT_ENCODING');
    expect(inherited, 'the child inherited environment variables').toEqual([]);
    expect(
      Object.keys(process.env).length,
      'the test runner has an environment to leak',
    ).toBeGreaterThan(1);
    expect(existsSync(`${pdfjs!.packageDir}/sandbox-escape-probe`)).toBe(false);
  });
});

describe('the limits are one set of numbers', () => {
  it('the extractor defaults are the limits the pure layer documents', () => {
    expect({ ...DEFAULT_LIMITS }).toEqual({ ...PDF_LIMITS, maxBytes: 8 * 1024 * 1024 });
  });
});
