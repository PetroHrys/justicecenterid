/**
 * Deterministic publication-safety rehearsal.
 *
 *   npm run rehearse:publication
 *
 * ---------------------------------------------------------------------------
 * WHAT IT PROVES, AND WHY IT IS A SCRIPT RATHER THAN A TEST
 * ---------------------------------------------------------------------------
 * The programme's central claim is that a static artefact built on the far side of a lease
 * boundary DIFFERS from one built before it. Proving that requires rebuilding, and `out/` is
 * shared state that every structural test reads — a test that rebuilds leaves the next one
 * reading an artefact from a different instant. That coupling is real and it already broke a
 * suite once, so the proof lives here, runs both builds, and restores an ordinary artefact.
 *
 * What is rehearsed:
 *
 *   1. LEASE EXPIRY      — a build four years on renders notices; a build today does not.
 *   2. REVOCATION        — a manifest revoking one source marks exactly its declared dependants.
 *   3. DEGRADE           — a corrupt manifest makes every declared dependant unpresentable,
 *                          AND fails the gate with exit 3 rather than passing quietly.
 *   4. NO JAVASCRIPT     — every notice is in the served markup, not in a script payload.
 *   5. WORDING           — a month rather than a machine date; no internal state name;
 *                          each fallback class renders its own sentence.
 *
 * Exit codes: 0 all rehearsals passed, 1 a rehearsal failed, 3 setup failed.
 */
import { execFileSync } from 'node:child_process';
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { join } from 'node:path';

const MANIFEST = join('data', 'publication', 'revocations.json');
const BACKUP = join('data', 'publication', '.revocations.rehearsal-backup');
const NOTICES = [
  'Not being presented as current',
  'describes a past competition',
  'could not be re-checked',
];

/** Every rehearsal builds at this instant, and every manifest is dated relative to it. */
const BUILD_AT = '2026-09-17T00:00:00.000Z';

const results = [];
const record = (name, passed, detail) => {
  results.push({ name, passed, detail });
  process.stdout.write(`${passed ? '  ✓' : '  ✖'} ${name}${detail ? ` — ${detail}` : ''}\n`);
};

function build(instant) {
  execFileSync('npm', ['run', 'build'], {
    env: { ...process.env, PUBLICATION_BUILD_INSTANT: instant },
    stdio: ['ignore', 'pipe', 'pipe'],
    maxBuffer: 64 * 1024 * 1024,
  });
}

function mainOf(route) {
  const file = join('out', `${route.replace(/^\//, '')}.html`);
  if (!existsSync(file)) return '';
  const match = /<main[\s\S]*?<\/main>/.exec(readFileSync(file, 'utf8'));
  return match ? match[0] : '';
}

const noticed = (route) => NOTICES.some((n) => mainOf(route).includes(n));

/* Preserve any real manifest so a rehearsal never destroys operational state. */
const hadManifest = existsSync(MANIFEST);
if (hadManifest) copyFileSync(MANIFEST, BACKUP);

const SAMPLE = '/countries/ireland/police-recruitment';
const UNRELATED = '/law-enforcement/police-use-of-force';
const NORWAY = '/countries/norway/police-recruitment';
/*
 * A PROCEDURAL dependant, whose fallback is `neutral-notice` rather than `render-historical`.
 * Without it the rehearsal exercised only campaign-class pages, and a mutation that deleted the
 * neutral notice entirely — fifteen of the thirty declared dependants — passed unnoticed.
 */
const PROCEDURAL = '/countries/czechia/police-recruitment';

try {
  /* ---------------------------------------------------------------- 1. lease expiry */
  if (hadManifest) rmSync(MANIFEST);
  build(BUILD_AT);
  const currentClean = !noticed(SAMPLE);
  build('2030-09-17T00:00:00.000Z');
  const expiredNoticed = noticed(SAMPLE);
  record(
    'an expired lease renders a notice that a current build does not',
    currentClean && expiredNoticed,
    `current=${currentClean ? 'clean' : 'NOTICED'} expired=${expiredNoticed ? 'noticed' : 'FAIL-OPEN'}`,
  );

  /*
   * The notice must read like the rest of the platform: a month, never a machine date. Checked
   * on the EXPIRY build, because that is the only case with a lease boundary to report — a
   * revoked claim has no boundary, and asserting a month there would be asserting a fact the
   * notice correctly does not have.
   *
   * Scoped to the notice, not the page: an earlier form scanned all of <main> and matched
   * "link verified 2026-09-06" in the source list, a citation detail shown deliberately for
   * several programmes. A rehearsal that fails on correct pre-existing behaviour gets switched
   * off.
   */
  const expiredNotice =
    /<aside[^>]*>(?:(?!<\/aside>)[\s\S])*?(?:Not being presented as current|describes a past competition|could not be re-checked)[\s\S]*?<\/aside>/.exec(
      mainOf(SAMPLE),
    );
  const expiredText = expiredNotice ? expiredNotice[0].replace(/<[^>]+>/g, ' ') : '';
  const hasMonth =
    /\b(January|February|March|April|May|June|July|August|September|October|November|December) \d{4}\b/.test(
      expiredText,
    );
  const hasMachineDate = /\d{4}-\d{2}-\d{2}|T\d{2}:\d{2}:\d{2}/.test(expiredText);
  record(
    'the expiry notice states a month, never a machine date',
    hasMonth && !hasMachineDate,
    `month=${hasMonth ? 'yes' : 'MISSING'} machineDate=${hasMachineDate ? 'LEAKED' : 'none'}`,
  );

  /* ---------------------------------------------------------------- 4. no javascript */
  const html = readFileSync(join('out', 'countries/ireland/police-recruitment.html'), 'utf8');
  const inMarkup = NOTICES.some((n) => mainOf(SAMPLE).includes(n));
  const scriptOnly = NOTICES.some((n) => html.includes(n)) && !inMarkup;
  record('the notice is served in the markup, not by a script', inMarkup && !scriptOnly);

  /* ---------------------------------------------------------------- 2. revocation */
  mkdirSync('data/publication', { recursive: true });
  /*
   * Dated just BEFORE the build instant, not "now".
   *
   * The first version used the wall clock while building at 2026-09-17T00:00:00Z, so the
   * manifest was twenty hours in the future relative to the build — correctly rejected as
   * future-dated, correctly degraded, and correctly reported by the rehearsal as over-broad.
   * The rehearsal was wrong, the system was right, and the failure is worth recording because
   * it is exactly the mistake an operator would make running a manifest generator and a build
   * with different clocks.
   */
  const generatedAt = new Date(Date.parse(BUILD_AT) - 60_000).toISOString();
  writeFileSync(
    MANIFEST,
    `${JSON.stringify(
      {
        entries: [
          {
            contentId: 'module:ireland/police-recruitment',
            effectiveFrom: generatedAt,
            evidence: { runId: 'rehearsal' },
            reason: 'evidence-changed',
            restorationRequirement: 'human-acceptance',
            sourceId: 'ie-garda-eligibility-regulations',
            state: 'awaiting-review',
          },
        ],
        generatedAt,
        policyVersion: 'publication-policy-1',
        runId: 'rehearsal',
        schema: 1,
      },
      null,
      2,
    )}\n`,
  );
  build(BUILD_AT);
  const revokedMarked = noticed(SAMPLE);
  const neighbourClean = !noticed(NORWAY) && !noticed(UNRELATED);
  record(
    'a revocation marks its declared dependant and nothing else',
    revokedMarked && neighbourClean,
    `target=${revokedMarked ? 'marked' : 'FAIL-OPEN'} neighbours=${neighbourClean ? 'clean' : 'OVER-BROAD'}`,
  );

  /* ---------------------------------------------------------------- 3. degrade */
  writeFileSync(MANIFEST, '{"schema":1,"policyVersion":"publication-policy-1","entr');
  build(BUILD_AT);
  const degraded = noticed(SAMPLE) && noticed(NORWAY) && noticed(PROCEDURAL);
  const stillNarrow = !noticed(UNRELATED);
  record(
    'a corrupt manifest degrades every declared dependant, of every class',
    degraded && stillNarrow,
    `declared=${degraded ? 'degraded' : 'FAIL-OPEN'} undeclared=${stillNarrow ? 'untouched' : 'OVER-BROAD'}`,
  );

  /*
   * The gate, with the corrupt manifest still on disk.
   *
   * Degrading the pages is only half of fail-closed. The other half is that the run which
   * produced the corrupt manifest must not go green — otherwise a manifest nobody can read
   * commits, deploys, and degrades thirty pages with no operator ever seeing a red tick. Exit 3
   * is reserved for exactly this, distinct from 1 (findings) so an operator can tell "the
   * artefact is unreadable" from "a page is unsafe".
   */
  const gate = (() => {
    try {
      execFileSync('node', ['scripts/publication/audit-publication.mjs'], {
        encoding: 'utf8',
        stdio: ['ignore', 'pipe', 'pipe'],
      });
      return { status: 0, output: '' };
    } catch (error) {
      return {
        status: error?.status ?? -1,
        output: `${error?.stdout ?? ''}${error?.stderr ?? ''}`,
      };
    }
  })();
  const refused = gate.status === 3;
  const explained = /UNUSABLE/.test(gate.output) && /manifest \w/.test(gate.output);
  record(
    'an unreadable manifest fails the gate, with the reason named',
    refused && explained,
    `exit=${gate.status}${refused ? '' : ' (expected 3)'} reason=${explained ? 'named' : 'MISSING'}`,
  );

  /*
   * A leak check on a build where notices ACTUALLY RENDER.
   *
   * The structural leak guard runs against an ordinary build, which has no notices at all — so
   * it could never catch a notice that prints its own internal state. A mutation that appended
   * the state name to the notice title passed everything until this existed.
   */
  const INTERNAL = [
    'awaiting-review',
    'confirmation-expiring',
    'manifest-unusable',
    'evidence-changed',
    'evidence-unavailable-beyond-policy',
    'lease-expired',
    'suppress-record',
    'bounded-caution',
    'render-historical',
    'neutral-notice',
    'fingerprintPrefix',
    'revocations.json',
  ];
  const leaked = INTERNAL.filter((term) =>
    [SAMPLE, NORWAY, PROCEDURAL].some((route) => mainOf(route).includes(term)),
  );
  record(
    'a notice never prints the internal state or reason it came from',
    leaked.length === 0,
    leaked.length === 0 ? 'nothing leaked' : `LEAKED: ${leaked.join(', ')}`,
  );

  /* The procedural fallback reads differently from the campaign one, and both must appear. */
  const neutral = /Not being presented as current/.test(mainOf(PROCEDURAL));
  const historical = /describes a past competition/.test(mainOf(SAMPLE));
  record(
    'each class renders the notice its fallback calls for, not one universal warning',
    neutral && historical,
    `neutral=${neutral ? 'yes' : 'MISSING'} historical=${historical ? 'yes' : 'MISSING'}`,
  );
} catch (error) {
  process.stderr.write(
    `✖ rehearsal setup failed: ${error?.message?.slice(0, 200) ?? 'unknown'}\n`,
  );
  process.exit(3);
} finally {
  /* Restore operational state and leave an ordinary artefact behind. */
  if (existsSync(MANIFEST)) rmSync(MANIFEST);
  if (hadManifest && existsSync(BACKUP)) {
    copyFileSync(BACKUP, MANIFEST);
    rmSync(BACKUP);
  }
  try {
    build(BUILD_AT);
  } catch {
    process.stderr.write('✖ could not restore an ordinary build\n');
  }
}

const failed = results.filter((r) => !r.passed);
process.stdout.write(
  failed.length === 0
    ? `\n✓ ${results.length} publication-safety rehearsals passed.\n`
    : `\n✖ ${failed.length} of ${results.length} rehearsals FAILED.\n`,
  () => process.exit(failed.length === 0 ? 0 : 1),
);
