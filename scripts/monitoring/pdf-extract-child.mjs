/**
 * The PDF text extractor — the CHILD half. Never imported; only ever started by pdf-extract.mjs.
 *
 *   node --permission --allow-fs-read=<pdfjs dir> --allow-fs-read=<this file>
 *        --disallow-code-generation-from-strings --max-old-space-size=<MiB>
 *        pdf-extract-child.mjs <limits JSON> <pdf.mjs file URL> <cmaps dir>
 *
 * Reads the document's bytes on standard input, writes ONE JSON result to file descriptor 3, and
 * exits. Standard output and standard error are discarded by the parent, so nothing pdf.js prints
 * — including warnings that can quote a font name or a string from the file — reaches a log.
 *
 * ---------------------------------------------------------------------------
 * WHAT THIS PROCESS CANNOT DO, AND WHO ENFORCES IT
 * ---------------------------------------------------------------------------
 * The node permission model, set by the parent's flags: no file writes anywhere, no file reads
 * outside the pdf.js package and this script, no child processes, no workers, no native addons,
 * no inspector. `--disallow-code-generation-from-strings` makes `eval` and `new Function` throw.
 * The environment is empty, so no credential is inherited. The permission model does not govern
 * the network, so that is closed here, before pdf.js is imported: `fetch` throws and the network
 * modules are refused. pdf.js is given bytes, never a URL, and the only paths it is given are the
 * package's own character-map directory.
 *
 * The decision behind all of this is docs/research/wave-130-pdf-extraction-decision.md.
 */
import { writeSync } from 'node:fs';

const NETWORK_MODULES = new Set(['http', 'https', 'http2', 'net', 'tls', 'dgram', 'dns']);

/* ------------------------------------------------------------------------ */
/* Close the network before anything else is loaded.                        */
/* ------------------------------------------------------------------------ */
globalThis.fetch = () => {
  throw new Error('network access is disabled in the PDF extractor');
};
const getBuiltin = process.getBuiltinModule?.bind(process);
if (getBuiltin) {
  process.getBuiltinModule = (id) => {
    const bare = String(id)
      .replace(/^node:/, '')
      .split('/')[0];
    if (NETWORK_MODULES.has(bare))
      throw new Error('network access is disabled in the PDF extractor');
    return getBuiltin(id);
  };
}

let answered = false;
function answer(result) {
  if (answered) return;
  answered = true;
  try {
    writeSync(3, JSON.stringify(result));
  } finally {
    process.exit(0);
  }
}

const [limitsJson, pdfModuleUrl, cmapDir] = process.argv.slice(2);
const limits = JSON.parse(limitsJson);

/* ------------------------------------------------------------------------ */
/* Bytes in, bounded.                                                       */
/* ------------------------------------------------------------------------ */
const chunks = [];
let received = 0;
for await (const chunk of process.stdin) {
  received += chunk.length;
  if (received > limits.maxBytes) answer({ outcome: 'limit-exceeded', detail: 'bytes' });
  chunks.push(chunk);
}
const bytes = new Uint8Array(Buffer.concat(chunks));
const SIGNATURE = [0x25, 0x50, 0x44, 0x46, 0x2d];
if (bytes.length < SIGNATURE.length || !SIGNATURE.every((b, i) => bytes[i] === b)) {
  answer({ outcome: 'malformed', detail: 'signature' });
}

/* ------------------------------------------------------------------------ */
/* Parse.                                                                   */
/* ------------------------------------------------------------------------ */
let pdfjs;
try {
  pdfjs = await import(pdfModuleUrl);
} catch (error) {
  answer({ outcome: 'extractor-failed', detail: `import:${error?.name ?? 'Error'}` });
}
const extractor = `pdfjs-dist@${pdfjs.version}`;

/** pdf.js's own error classes for a document it cannot accept. */
const DOCUMENT_ERRORS = new Set([
  'InvalidPDFException',
  'MissingPDFException',
  'UnexpectedResponseException',
  'FormatError',
  'UnknownErrorException',
]);

let task;
let document;
try {
  task = pdfjs.getDocument({
    data: bytes,
    /* Errors only: warnings can quote font names and strings from the file. */
    verbosity: 0,
    /* A recoverable error is reported, not papered over into a different document. */
    stopAtErrors: true,
    /* No rendering of any kind happens here, and no glyph is ever compiled into a function. */
    isEvalSupported: false,
    disableFontFace: true,
    useSystemFonts: false,
    isOffscreenCanvasSupported: false,
    enableXfa: false,
    /* Local files from the package only; never a URL. */
    cMapUrl: cmapDir,
    cMapPacked: true,
    standardFontDataUrl: null,
    wasmUrl: null,
    iccUrl: null,
  });
  document = await task.promise;
} catch (error) {
  const name = error?.name ?? 'Error';
  if (name === 'PasswordException') answer({ outcome: 'encrypted', extractor });
  if (DOCUMENT_ERRORS.has(name)) answer({ outcome: 'malformed', extractor, detail: name });
  answer({ outcome: 'extractor-failed', extractor, detail: `open:${name}` });
}

if (document.numPages > limits.maxPages) {
  answer({ outcome: 'limit-exceeded', extractor, detail: 'pages', pages: document.numPages });
}

const pageTexts = [];
let characters = 0;
try {
  for (let number = 1; number <= document.numPages; number += 1) {
    const page = await document.getPage(number);
    /* Page text content and nothing else: no annotations, no attachments, no metadata. */
    const content = await page.getTextContent({ includeMarkedContent: false });
    let text = '';
    for (const item of content.items) {
      if (typeof item.str !== 'string') continue;
      text += item.str;
      text += item.hasEOL ? '\n' : ' ';
    }
    characters += text.length;
    if (characters > limits.maxCharacters) {
      answer({
        outcome: 'limit-exceeded',
        extractor,
        detail: 'characters',
        pages: document.numPages,
      });
    }
    pageTexts.push(text);
    page.cleanup();
  }
} catch (error) {
  const name = error?.name ?? 'Error';
  if (DOCUMENT_ERRORS.has(name)) answer({ outcome: 'malformed', extractor, detail: name });
  answer({ outcome: 'extractor-failed', extractor, detail: `page:${name}` });
}
await task.destroy().catch(() => {});

if (pageTexts.every((text) => text.trim() === '')) {
  answer({ outcome: 'no-text-layer', extractor, pages: pageTexts.length, characters: 0 });
}
answer({
  outcome: 'text-extracted',
  extractor,
  pages: pageTexts.length,
  characters,
  pageTexts,
});
