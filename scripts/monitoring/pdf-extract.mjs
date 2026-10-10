/**
 * The PDF text extractor — the PARENT half. Starts one sandboxed child per document.
 *
 * This is the only file in the repository that knows where pdf.js lives, and it never imports it:
 * it passes the library's path to a child process that runs under Node's permission model. A guard
 * fails if anything under src/ imports this file or pdf.js, because src/ is what the site is built
 * from. The pure half — outcomes, limits, normalization, comparability — is src/monitoring/pdf.ts.
 *
 * ---------------------------------------------------------------------------
 * THE CONTRACT
 * ---------------------------------------------------------------------------
 * `extractPdf(bytes)` always resolves, never rejects, and always resolves to one of the named
 * outcomes in PDF_EXTRACTION_OUTCOMES. Text is returned ONLY for `text-extracted`, only in memory,
 * and only to the caller, which hands it to the normalizer and drops it. Nothing here writes a
 * file, and nothing here logs: a diagnostic is an outcome code, a short detail and two counts.
 *
 * ---------------------------------------------------------------------------
 * TERMINATION IS THE PARENT'S JOB
 * ---------------------------------------------------------------------------
 * pdf.js offers no way to stop a parse from inside. So the parse runs in a process the parent can
 * kill: on the deadline the child gets SIGKILL — not a polite signal it could ignore — and the
 * outcome is `timeout`. A child that writes more than it could legitimately write is killed too.
 */
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const CHILD_SCRIPT = fileURLToPath(new URL('./pdf-extract-child.mjs', import.meta.url));

const OUTCOMES = new Set([
  'text-extracted',
  'no-text-layer',
  'encrypted',
  'malformed',
  'limit-exceeded',
  'timeout',
  'wrong-media-type',
  'extractor-unavailable',
  'extractor-failed',
]);

/** Whether this Node can run the extractor under its permission model at all. */
export function sandboxAvailable(flags = process.allowedNodeEnvironmentFlags) {
  return flags.has('--permission');
}

/** The defaults, which a test holds equal to PDF_LIMITS in src/monitoring/pdf.ts. */
export const DEFAULT_LIMITS = Object.freeze({
  maxBytes: 8 * 1024 * 1024,
  maxPages: 400,
  maxCharacters: 1_500_000,
  deadlineMs: 20_000,
  heapMb: 256,
});

/**
 * The flags every extractor child runs under. Exported so the sandbox test proves THESE flags,
 * not a copy of them that could drift.
 */
export function sandboxArgs({ packageDir, childScript, heapMb }) {
  return [
    '--permission',
    `--allow-fs-read=${packageDir}`,
    `--allow-fs-read=${childScript}`,
    '--disallow-code-generation-from-strings',
    `--max-old-space-size=${heapMb}`,
  ];
}

export function locatePdfjs() {
  try {
    const require = createRequire(import.meta.url);
    const packageDir = dirname(require.resolve('pdfjs-dist/package.json'));
    return {
      packageDir,
      moduleUrl: pathToFileURL(join(packageDir, 'legacy', 'build', 'pdf.mjs')).href,
      cmapDir: `${join(packageDir, 'cmaps')}/`,
    };
  } catch {
    return undefined;
  }
}

/**
 * Validate what came back on the result channel. A child is untrusted output too: a malformed
 * result is `extractor-failed`, never a partial reading.
 */
function validated(raw, limits) {
  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return { outcome: 'extractor-failed', detail: 'protocol' };
  }
  if (!parsed || typeof parsed !== 'object' || !OUTCOMES.has(parsed.outcome)) {
    return { outcome: 'extractor-failed', detail: 'protocol' };
  }
  const result = { outcome: parsed.outcome };
  if (typeof parsed.extractor === 'string' && /^pdfjs-dist@[0-9.]+$/.test(parsed.extractor)) {
    result.extractor = parsed.extractor;
  }
  if (Number.isInteger(parsed.pages)) result.pages = parsed.pages;
  if (Number.isInteger(parsed.characters)) result.characters = parsed.characters;
  if (typeof parsed.detail === 'string') result.detail = parsed.detail.slice(0, 48);
  if (parsed.outcome === 'text-extracted') {
    const texts = parsed.pageTexts;
    if (
      !Array.isArray(texts) ||
      !texts.every((t) => typeof t === 'string') ||
      !result.extractor
    ) {
      return { outcome: 'extractor-failed', detail: 'protocol' };
    }
    const total = texts.reduce((sum, t) => sum + t.length, 0);
    if (texts.length > limits.maxPages || total > limits.maxCharacters) {
      return { outcome: 'limit-exceeded', detail: 'protocol' };
    }
    result.pageTexts = texts;
    result.pages = texts.length;
    result.characters = total;
  }
  return result;
}

/**
 * Extract the text of one PDF, in a sandboxed child, within hard limits.
 *
 * @param {Uint8Array} bytes the document, already bounded by the transport
 * @param {object} options `limits` (defaults below); `childScript`, `allowedFlags` and `pdfjs` exist
 *   only so tests can put a probe where the child or the library would be
 */
export function extractPdf(bytes, options = {}) {
  const limits = { ...DEFAULT_LIMITS, ...options.limits };
  if (!sandboxAvailable(options.allowedFlags)) {
    return Promise.resolve({ outcome: 'extractor-unavailable', detail: 'no-permission-model' });
  }
  const pdfjs = options.pdfjs ?? locatePdfjs();
  if (!pdfjs)
    return Promise.resolve({ outcome: 'extractor-unavailable', detail: 'not-installed' });
  const childScript = options.childScript ?? CHILD_SCRIPT;

  return new Promise((resolve) => {
    let settled = false;
    let reason;
    const finish = (result) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resolve(result);
    };

    const child = spawn(
      process.execPath,
      [
        ...sandboxArgs({ packageDir: pdfjs.packageDir, childScript, heapMb: limits.heapMb }),
        childScript,
        JSON.stringify({
          maxBytes: limits.maxBytes,
          maxPages: limits.maxPages,
          maxCharacters: limits.maxCharacters,
        }),
        pdfjs.moduleUrl,
        pdfjs.cmapDir,
      ],
      {
        /* stdout and stderr are DISCARDED: pdf.js warnings can quote the document. */
        stdio: ['pipe', 'ignore', 'ignore', 'pipe'],
        /* An empty environment: no token, no path, no proxy setting reaches the parser. */
        env: {},
        cwd: pdfjs.packageDir,
        windowsHide: true,
      },
    );

    const timer = setTimeout(() => {
      reason = 'timeout';
      child.kill('SIGKILL');
    }, limits.deadlineMs);

    /* The most a legitimate answer can be: every permitted character, escaped, plus framing. */
    const ceiling = limits.maxCharacters * 6 + 1024 * 1024;
    const received = [];
    let size = 0;
    child.stdio[3].on('data', (chunk) => {
      size += chunk.length;
      if (size > ceiling) {
        reason = 'output';
        child.kill('SIGKILL');
        return;
      }
      received.push(chunk);
    });
    child.stdio[3].on('error', () => {});
    child.stdin.on('error', () => {});
    child.on('error', () => finish({ outcome: 'extractor-failed', detail: 'spawn' }));
    child.on('close', (code, signal) => {
      if (reason === 'timeout')
        return finish({ outcome: 'timeout', detail: `${limits.deadlineMs}ms` });
      if (reason === 'output') return finish({ outcome: 'limit-exceeded', detail: 'output' });
      if (signal) return finish({ outcome: 'extractor-failed', detail: `signal:${signal}` });
      if (code !== 0) return finish({ outcome: 'extractor-failed', detail: `exit:${code}` });
      finish(validated(Buffer.concat(received).toString('utf8'), limits));
    });

    child.stdin.end(Buffer.from(bytes.buffer, bytes.byteOffset, bytes.byteLength));
  });
}
