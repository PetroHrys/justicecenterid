import { fingerprint } from './normalize';
import type { ObservationOutcome } from './types';

/**
 * PDF evidence: the pure half.
 *
 * ---------------------------------------------------------------------------
 * WHAT LIVES HERE AND WHAT DOES NOT
 * ---------------------------------------------------------------------------
 * The parser does not. It runs in a separate, permission-restricted Node process started by
 * scripts/monitoring/pdf-extract.mjs, and nothing under src/ imports it — a guard fails if anything
 * does, because src/ is what the site is built from and a PDF parser has no business near a
 * browser. The decision, and the threat model behind it, is
 * docs/research/wave-130-pdf-extraction-decision.md.
 *
 * What lives here is everything that can be decided without the parser: whether bytes are a PDF
 * at all, what each way an extraction can end is called and what it licenses, how extracted text
 * becomes comparable text, and which extractor a fingerprint was made by. All of it is pure, so the
 * failure semantics are asserted without spawning anything.
 *
 * ---------------------------------------------------------------------------
 * EXTRACTED IS NOT ANCHORED
 * ---------------------------------------------------------------------------
 * A parser that returns text has proved that the bytes contained text. It has not proved the text
 * is the document the citation means, or that the provision is in it. That is what anchors are
 * for, and a PDF is held to the same rule as every other content source: it is content-monitored
 * only under a declared evidence scope whose anchors must all be found in the extracted text.
 */

/** The media type a PDF source must be served as. A `.pdf` extension proves nothing. */
export const PDF_MEDIA_TYPE = 'application/pdf';

/**
 * Hard limits on one extraction, measured against the corpus before they were set.
 *
 * The nine PDFs this monitor reads run to 8–137 pages and 24,139–390,849 extracted characters,
 * and each took under half a second. The caps sit well above that and well below anything a
 * runner would notice. Exceeding one is `limit-exceeded`: the document is not read at all, rather
 * than read in part, because a reading that stops at an arbitrary page would make an anchor's
 * presence depend on where the cut fell.
 */
export const PDF_LIMITS = {
  maxPages: 400,
  maxCharacters: 1_500_000,
  /** Wall-clock deadline for the child process, after which it is killed with SIGKILL. */
  deadlineMs: 20_000,
  /** The child's own heap ceiling, in MiB. Exhausting it ends the child, not the monitor. */
  heapMb: 256,
} as const;

/**
 * How one extraction can end. Mutually exclusive, and every value but the first is a failure.
 *
 *   `text-extracted`        the document parsed and carried text.
 *   `no-text-layer`         it parsed and carried NO text — a scan, or pages of images.
 *   `encrypted`             it needs a password.
 *   `malformed`             it is not a well-formed PDF, or it does not start with the signature.
 *   `limit-exceeded`        too many pages, or too many characters, or too many bytes on the pipe.
 *   `timeout`               the child did not answer before the deadline and was killed.
 *   `wrong-media-type`      the server said it was not a PDF.
 *   `extractor-unavailable` this Node has no permission model, so the parser is never started.
 *   `extractor-failed`      the child died, or answered with something that is not a result.
 */
export const PDF_EXTRACTION_OUTCOMES = [
  'text-extracted',
  'no-text-layer',
  'encrypted',
  'malformed',
  'limit-exceeded',
  'timeout',
  'wrong-media-type',
  'extractor-unavailable',
  'extractor-failed',
] as const;
export type PdfExtractionOutcome = (typeof PDF_EXTRACTION_OUTCOMES)[number];

/** What the extractor hands back. `text` exists only for `text-extracted` and only in memory. */
export interface PdfExtraction {
  outcome: PdfExtractionOutcome;
  /** `pdfjs-dist@<version>`, reported by the child from the library it actually loaded. */
  extractor?: string;
  pages?: number;
  characters?: number;
  /** Page texts in page order. Never logged, never stored, never sent anywhere but the normalizer. */
  pageTexts?: readonly string[];
  /** A short code for an editor: which limit, which error class. Never document text. */
  detail?: string;
}

/**
 * The comparability identity of a PDF fingerprint.
 *
 * The extractor's version is IN it. A pdf.js upgrade can change how a line is split or a ligature
 * is decoded, and if that arrived as a content change it would file a review for every PDF on the
 * same night. With the version here, old and new observations are incomparable instead — which the
 * publication manifest already treats as a re-acceptance we caused, not a fact about the publisher.
 */
export function pdfNormalizerVersion(extractor: string): string {
  return `pdf-text-1/${extractor}`;
}

/**
 * Whether bytes are a PDF. The header must be the first thing in the file.
 *
 * Stricter than some readers, which tolerate junk before the header. A document whose first bytes
 * are not `%PDF-` is not what a PDF citation was written against, and parsing it anyway would be
 * trusting the parser's recovery over the publisher's file.
 */
export function hasPdfSignature(bytes: Uint8Array): boolean {
  const signature = [0x25, 0x50, 0x44, 0x46, 0x2d];
  if (bytes.length < signature.length) return false;
  return signature.every((byte, index) => bytes[index] === byte);
}

/**
 * Extracted page texts to comparable text.
 *
 * Unicode NFC, so a publisher re-saving with decomposed accents is not a content change. The
 * invisible formatting characters the HTML normalizer already removes, for the same reason. Every
 * run of whitespace becomes one space, within a page and at each page boundary, so the boundary is
 * predictable and a reflow is not a change. Nothing else: no hyphen repair, no ligature mapping, no
 * line rejoining — each of those is a guess about the document, and a guess that differs between
 * two runs is a false alarm.
 *
 * Document metadata never reaches here. The child reads page text content only; the title, author,
 * producer, dates, XMP, annotations and attachments are never asked for.
 */
export function normalizePdfText(pageTexts: readonly string[]): string {
  return pageTexts
    .map((page) =>
      page
        .normalize('NFC')
        .replace(/[­​⁠﻿]/g, '')
        .replace(/\s+/g, ' ')
        .trim(),
    )
    .filter((page) => page.length > 0)
    .join(' ');
}

/** The digest of normalized PDF text under one extractor. */
export function fingerprintPdf(text: string, extractor: string): string {
  return fingerprint(text, pdfNormalizerVersion(extractor));
}

/**
 * What an extraction licenses the monitor to say.
 *
 * `extraction-failed` is about the DOCUMENT and is `attention`: the publisher's file is now
 * encrypted, scanned, broken, over a limit or not a PDF, and a person should look. `extractor-error`
 * is about OUR TOOLING and is `inconclusive`: a deadline, a crash, a Node without the sandbox.
 * Neither carries a fingerprint, so neither can ever be compared, classified `unchanged`, or used
 * to renew a lease.
 */
export function pdfObservationOutcome(extraction: PdfExtraction): {
  outcome: ObservationOutcome;
  diagnostic?: string;
} {
  switch (extraction.outcome) {
    case 'text-extracted':
      return { outcome: 'content-observed' };
    case 'no-text-layer':
    case 'encrypted':
    case 'malformed':
    case 'limit-exceeded':
    case 'wrong-media-type':
      return {
        outcome: 'extraction-failed',
        diagnostic: `pdf:${extraction.outcome}${extraction.detail ? `:${extraction.detail}` : ''}`,
      };
    case 'timeout':
    case 'extractor-unavailable':
    case 'extractor-failed':
      return {
        outcome: 'extractor-error',
        diagnostic: `pdf:${extraction.outcome}${extraction.detail ? `:${extraction.detail}` : ''}`,
      };
  }
}

/** Whether a policy observes this source by reading its PDF text. */
export function readsPdf(expectedContentTypes: readonly string[], mode: string): boolean {
  return mode === 'content' && expectedContentTypes.includes(PDF_MEDIA_TYPE);
}
