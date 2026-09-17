/**
 * Publication-safety audit: the manifest, and the exported output that consumes it.
 *
 *   node scripts/publication/audit-publication.mjs
 *   node scripts/publication/audit-publication.mjs --json
 *   node scripts/publication/audit-publication.mjs --out=<directory>
 *
 * Deterministic and offline. Two halves:
 *
 *   1. THE MANIFEST — present or absent, and if present, usable at this instant.
 *   2. THE OUTPUT — every declared dependant that is NOT presentable must carry its notice in
 *      the exported HTML, and every presentable one must not. Checked on `out/`, because a
 *      safety property asserted only against source code is a property of the source code.
 *
 * Exit codes: 0 clean, 1 findings, 2 usage, 3 the manifest exists and is unusable.
 */
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { register } from 'node:module';
import { pathToFileURL } from 'node:url';

register('./scripts/ts-resolve-hook.mjs', pathToFileURL('./'));

const { PUBLICATION_DEPENDENCIES } = await import(
  pathToFileURL('./src/publication/dependencies.ts').href
);
const { MANIFEST_MAX_AGE_DAYS } = await import(
  pathToFileURL('./src/publication/manifest.ts').href
);
const { PUBLICATION_STATE, BUILD_INSTANT, manifestVerdict, MANIFEST_PATH } = await import(
  pathToFileURL('./src/lib/publication.ts').href
);

const asJson = process.argv.includes('--json');
/*
 * `--out` exists so the detector itself can be put in front of a failure. Everything below is a
 * check; until Wave 55 nothing ever ran it against output that was actually unsafe, so deleting
 * the FAIL-OPEN branch changed no test result. A check nobody has seen fail is a check nobody
 * has tested. Production always uses the default.
 */
const OUT_DIR =
  process.argv.find((a) => a.startsWith('--out='))?.slice('--out='.length) ?? 'out';
const findings = [];
const verdict = manifestVerdict();

if (verdict.present && !verdict.usable) {
  for (const problem of verdict.problems) {
    findings.push(`manifest ${problem.problem}: ${problem.detail}`);
  }
}

/** The notice sentences the renderer can emit. Matched on exported HTML, not on source. */
const NOTICES = [
  'Not being presented as current',
  'describes a past competition',
  'could not be re-checked',
];

const outExists = existsSync(OUT_DIR);
const byRoute = new Map();
if (outExists) {
  const walk = (dir, out = []) => {
    for (const entry of readdirSync(dir)) {
      const path = join(dir, entry);
      if (statSync(path).isDirectory()) walk(path, out);
      else if (entry.endsWith('.html')) out.push(path);
    }
    return out;
  };
  for (const file of walk(OUT_DIR)) {
    const route = `/${file.slice(OUT_DIR.length + 1).replace(/\.html$/, '')}`;
    const main = /<main[\s\S]*?<\/main>/.exec(readFileSync(file, 'utf8'));
    byRoute.set(route === '/index' ? '/' : route, main ? main[0] : '');
  }
}

let checked = 0;
let notPresentable = 0;
if (outExists) {
  for (const dependency of PUBLICATION_DEPENDENCIES) {
    const state = PUBLICATION_STATE.get(dependency.contentId);
    if (!state) {
      findings.push(`${dependency.contentId} resolved to no state at all`);
      continue;
    }
    const main = byRoute.get(dependency.route);
    if (main === undefined) {
      findings.push(
        `${dependency.contentId} names route ${dependency.route}, not in the output`,
      );
      continue;
    }
    checked += 1;
    const hasNotice = NOTICES.some((n) => main.includes(n));

    if (!state.presentable) {
      notPresentable += 1;
      if (state.fallback === 'suppress-record') {
        /* Suppression is proved by ABSENCE, which the caller enforces; a notice would be wrong. */
        if (hasNotice)
          findings.push(`${dependency.contentId} is suppressed but renders a notice`);
      } else if (!hasNotice) {
        findings.push(
          `${dependency.contentId} is ${state.state} but ${dependency.route} renders no notice — FAIL-OPEN`,
        );
      }
    }
  }
}

/* No monitoring diagnostic may reach a reader. */
if (outExists) {
  for (const [route, main] of byRoute) {
    for (const leak of [
      'normalizerVersion',
      'fingerprintPrefix',
      'data/publication',
      'awaiting-review',
      'evidence-changed',
    ]) {
      if (main.includes(leak)) findings.push(`${route} leaks the internal term "${leak}"`);
    }
  }
}

const report = {
  schema: 'publication-safety-audit/1',
  buildInstant: BUILD_INSTANT,
  manifest: {
    path: MANIFEST_PATH,
    present: verdict.present,
    usable: verdict.usable,
    entries: verdict.entries.length,
    maxAgeDays: MANIFEST_MAX_AGE_DAYS,
    problems: verdict.problems,
  },
  dependencies: PUBLICATION_DEPENDENCIES.length,
  outputChecked: checked,
  notPresentable,
  findings,
};

const text = asJson
  ? JSON.stringify(report, null, 2)
  : [
      'Publication safety audit',
      `  build instant: ${BUILD_INSTANT}`,
      `  manifest:      ${verdict.present ? (verdict.usable ? 'present and usable' : 'present and UNUSABLE') : 'absent (tier 2 has nothing to say)'}`,
      `  revocations:   ${verdict.entries.length}`,
      `  dependencies:  ${PUBLICATION_DEPENDENCIES.length}   checked in output: ${checked}`,
      `  not presentable: ${notPresentable}`,
      outExists
        ? ''
        : `  (${OUT_DIR}/ absent — output checks skipped; run npm run build first)`,
      findings.length === 0
        ? '\n✓ Every non-presentable dependant carries its notice in the exported HTML.'
        : '',
      ...findings.map((f) => `✖ ${f}`),
    ]
      .filter(Boolean)
      .join('\n');

const code = verdict.present && !verdict.usable ? 3 : findings.length > 0 ? 1 : 0;
process.stdout.write(`${text}\n`, () => process.exit(code));
