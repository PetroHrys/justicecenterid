import type { PdfExtraction } from '../../src/monitoring/pdf';

/**
 * The extractor boundary, typed — the same reason fetch.d.mts exists: what the child process hands
 * back is the pure layer's own input type, and leaving it untyped would let an outcome string drift
 * away from the union the classifier switches on.
 */
export declare const CHILD_SCRIPT: string;

export interface PdfExtractLimits {
  maxBytes?: number;
  maxPages?: number;
  maxCharacters?: number;
  deadlineMs?: number;
  heapMb?: number;
}

export declare const DEFAULT_LIMITS: Readonly<Required<PdfExtractLimits>>;

export declare function sandboxArgs(input: {
  packageDir: string;
  childScript: string;
  heapMb: number;
}): string[];

export declare function locatePdfjs():
  { packageDir: string; moduleUrl: string; cmapDir: string } | undefined;

export declare function sandboxAvailable(flags?: ReadonlySet<string>): boolean;

export declare function extractPdf(
  bytes: Uint8Array,
  options?: {
    limits?: PdfExtractLimits;
    /** Tests only: a different child script, to prove termination against one that never answers. */
    childScript?: string;
    /** Tests only: the flag set to check for the permission model. */
    allowedFlags?: ReadonlySet<string>;
    /** Tests only: a stand-in for the library, to observe what the child lets it reach. */
    pdfjs?: { packageDir: string; moduleUrl: string; cmapDir: string };
  },
): Promise<PdfExtraction>;
