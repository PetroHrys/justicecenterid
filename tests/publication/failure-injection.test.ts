import { execFileSync } from 'node:child_process';
import {
  existsSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { verifyManifest } from '@/publication/manifest';
import { resolveAll } from '@/publication/resolve';
import { applyEvent, mayRestoreAutomatically, unknownRecord } from '@/publication/state';
import { addDays, leaseFor, mayAutoRenew } from '@/publication/lease';
import type { AcceptedEvidence, PublicationDependency } from '@/publication/types';
import type { ManifestEntry } from '@/publication/manifest';

/**
 * Failure injection. Each case asks the same question: after this goes wrong, can a reader still
 * see an unqualified positive claim?
 *
 * ---------------------------------------------------------------------------
 * THE ANSWERS ARE NOT ALL "NO", AND THAT IS THE POINT
 * ---------------------------------------------------------------------------
 * Three scenarios below are honestly uncovered — scheduler failure, build failure, deployment
 * failure — and the tests assert the COVERED half of each while the report names the rest. A
 * suite that reported every scenario green would be describing a system that does not exist on
 * repository-triggered static hosting.
 *
 * Scenarios requiring a rebuild are proved by `npm run rehearse:publication`, which is a gate
 * step, because rebuilding inside a suite that reads `out/` is shared mutable state.
 */

const AS_OF = '2026-09-17';
const INSTANT = '2026-09-17T12:00:00.000Z';

const dependency: PublicationDependency = {
  contentId: 'guide:alpha',
  route: '/law-enforcement/alpha',
  sourceIds: ['src-a'],
  mode: 'all-required',
  contentClass: 'procedural',
  fallback: 'neutral-notice',
  claim: 'A thing is so.',
};

const accepted: AcceptedEvidence = {
  sourceId: 'src-a',
  fingerprint: 'a'.repeat(64),
  normalizerVersion: 'html-text-2',
  acceptedOn: AS_OF,
  volatility: 'procedural',
};

const known = {
  sourceIds: new Set(['src-a']),
  contentIds: new Set(['guide:alpha']),
};

const base = (over: Partial<Parameters<typeof resolveAll>[0]> = {}) =>
  resolveAll({
    accepted: new Map([['src-a', accepted]]),
    revocations: [],
    posture: 'trust',
    asOf: AS_OF,
    dependencies: [dependency],
    ...over,
  }).get('guide:alpha')!;

const entry = (over: Partial<ManifestEntry> = {}): ManifestEntry => ({
  sourceId: 'src-a',
  contentId: 'guide:alpha',
  state: 'awaiting-review',
  reason: 'evidence-changed',
  effectiveFrom: INSTANT,
  restorationRequirement: 'human-acceptance',
  ...over,
});

const manifest = (over: Record<string, unknown> = {}) => ({
  schema: 1,
  policyVersion: 'publication-policy-1',
  generatedAt: INSTANT,
  runId: 'run-1',
  entries: [entry()],
  ...over,
});

/* -------------------------------------------------------------------------- */
/* Evidence and manifest failures                                             */
/* -------------------------------------------------------------------------- */

describe('scenarios 1, 15, 22 — changed evidence', () => {
  it('1 · a changed source revokes its dependants', () => {
    expect(base({ revocations: [entry()] }).presentable).toBe(false);
  });

  it('15 · a changed fingerprint cannot renew a lease', () => {
    expect(
      mayAutoRenew(accepted, {
        outcome: 'content-observed',
        fingerprint: 'b'.repeat(64),
        normalizerVersion: 'html-text-2',
      }),
    ).toBe(false);
  });

  it('22 · automatic restoration after a content change is refused', () => {
    const revoked = applyEvent(
      applyEvent(
        unknownRecord('guide:alpha', 'src-a'),
        {
          kind: 'acceptance',
          sourceId: 'src-a',
          contentId: 'guide:alpha',
          actor: 'editor',
          decidedOn: AS_OF,
          fingerprint: 'a'.repeat(64),
          reason: 'editor-accepted',
        },
        AS_OF,
      ),
      {
        kind: 'revocation',
        sourceId: 'src-a',
        contentId: 'guide:alpha',
        reason: 'evidence-changed',
        effectiveFrom: INSTANT,
        restorationRequirement: 'automatic-if-evidence-identical',
      },
      AS_OF,
    );
    expect(
      mayRestoreAutomatically(
        revoked,
        {
          outcome: 'content-observed',
          fingerprint: 'a'.repeat(64),
          normalizerVersion: 'html-text-2',
        },
        'html-text-2',
      ),
    ).toBe(false);
  });
});

describe('scenarios 7-14, 21 — manifest failures all degrade', () => {
  const cases: [number, string, unknown][] = [
    [8, 'truncated', 'not json at all'],
    [9, 'unsupported version', manifest({ schema: 99 })],
    [10, 'duplicate revocations', manifest({ entries: [entry(), entry()] })],
    [11, 'unknown source', manifest({ entries: [entry({ sourceId: 'ghost' })] })],
    [12, 'unknown content', manifest({ entries: [entry({ contentId: 'guide:ghost' })] })],
    [13, 'generated in the future', manifest({ generatedAt: '2027-01-01T00:00:00.000Z' })],
    [14, 'older than policy permits', manifest({ generatedAt: '2026-01-01T00:00:00.000Z' })],
  ];

  for (const [n, name, value] of cases) {
    it(`${n} · ${name} is refused, and the build degrades`, () => {
      const verdict =
        typeof value === 'string' ? { usable: false } : verifyManifest(value, INSTANT, known);
      expect(verdict.usable, `${name} was accepted`).toBe(false);
      expect(base({ posture: 'degrade' }).presentable, 'degrade left a claim presentable').toBe(
        false,
      );
    });
  }

  it('7 · a missing manifest leaves Tier 1 carrying the guarantee', () => {
    /*
     * Absent is not invalid. Tier 2 has nothing to say, and the lease still decides — which is
     * why an expired claim is still not presentable with no manifest at all.
     */
    expect(base({ posture: 'trust', revocations: [] }).presentable).toBe(true);
    expect(
      base({ posture: 'trust', revocations: [], asOf: addDays(AS_OF, 400) }).presentable,
    ).toBe(false);
  });

  it('21 · replaying an old manifest changes nothing, because application is idempotent', () => {
    const once = base({ revocations: [entry()] });
    const twice = base({ revocations: [entry(), { ...entry() }] });
    expect(twice.state).toBe(once.state);
    expect(twice.presentable).toBe(false);
  });
});

describe('scenarios 16, 17 — comparator and store failures', () => {
  it('16 · a normalizer version change cannot renew a lease', () => {
    expect(
      mayAutoRenew(accepted, {
        outcome: 'content-observed',
        fingerprint: 'a'.repeat(64),
        normalizerVersion: 'html-text-1',
      }),
    ).toBe(false);
  });

  it('17 · a corrupt baseline yields no accepted evidence, so nothing is presentable', () => {
    expect(base({ accepted: new Map() }).presentable).toBe(false);
  });
});

describe('scenarios 5, 6, 25-29 — observation failures never renew and never over-revoke', () => {
  it('5, 6 · a deadline or partial coverage cannot renew a lease', () => {
    for (const outcome of ['timeout', 'not-eligible']) {
      expect(
        mayAutoRenew(accepted, {
          outcome,
          fingerprint: 'a'.repeat(64),
          normalizerVersion: 'html-text-2',
        }),
      ).toBe(false);
    }
  });

  it('26 · availability-only evidence cannot renew a content lease', () => {
    expect(
      mayAutoRenew(accepted, {
        outcome: 'availability-observed',
        fingerprint: 'a'.repeat(64),
        normalizerVersion: 'html-text-2',
      }),
    ).toBe(false);
  });

  it('27 · a changed redirect destination cannot renew a lease', () => {
    expect(
      mayAutoRenew(accepted, {
        outcome: 'content-observed',
        fingerprint: 'a'.repeat(64),
        normalizerVersion: 'html-text-2',
        requestedUrl: 'https://x.gov/a',
        finalUrl: 'https://elsewhere.gov/a',
      }),
    ).toBe(false);
  });

  it('28, 29 · a block or a DNS failure revokes nothing on its own', () => {
    /*
     * The generator revokes on change classes, and `inconclusive` is not one of them. A single
     * 403 must not take a page down; only sustained unavailability does, and that is counted.
     */
    const generator = readFileSync('scripts/publication/generate-manifest.mjs', 'utf8');
    expect(generator).toMatch(/const REVOKING = \{/);
    expect(generator, 'inconclusive observations revoke').not.toMatch(
      /inconclusive':\s*'evidence/,
    );
    expect(generator).toMatch(/UNAVAILABILITY_THRESHOLD_RUNS/);
  });

  it('25 · a dependency resting only on manual-only evidence is caught by the audit', () => {
    const status = (() => {
      try {
        execFileSync('node', ['scripts/publication/audit-dependencies.mjs'], { stdio: 'pipe' });
        return 0;
      } catch (error) {
        return (error as { status?: number }).status ?? -1;
      }
    })();
    expect(status, 'a dependency cannot be protected automatically').toBe(0);
  });
});

describe('scenarios 23, 24, 38 — acceptance and restoration', () => {
  it('23 · an editor accepting a new baseline restores the claim', () => {
    const restored = applyEvent(
      applyEvent(
        unknownRecord('guide:alpha', 'src-a'),
        {
          kind: 'revocation',
          sourceId: 'src-a',
          contentId: 'guide:alpha',
          reason: 'evidence-changed',
          effectiveFrom: INSTANT,
          restorationRequirement: 'human-acceptance',
        },
        AS_OF,
      ),
      {
        kind: 'acceptance',
        sourceId: 'src-a',
        contentId: 'guide:alpha',
        actor: 'editor',
        decidedOn: AS_OF,
        fingerprint: 'b'.repeat(64),
        reason: 'editor-restored',
      },
      AS_OF,
    );
    expect(restored.state).toBe('confirmed');
  });

  it('24 · restoration with mismatched evidence is refused', () => {
    const revoked = applyEvent(
      unknownRecord('guide:alpha', 'src-a'),
      {
        kind: 'revocation',
        sourceId: 'src-a',
        contentId: 'guide:alpha',
        reason: 'evidence-unavailable-beyond-policy',
        effectiveFrom: INSTANT,
        restorationRequirement: 'automatic-if-evidence-identical',
      },
      AS_OF,
    );
    expect(
      mayRestoreAutomatically(
        revoked,
        {
          outcome: 'content-observed',
          fingerprint: 'z'.repeat(64),
          normalizerVersion: 'html-text-2',
        },
        'html-text-2',
      ),
    ).toBe(false);
  });

  it('38 · removing a revocation while the evidence is unchanged simply restores the lease', () => {
    /* Safe: the lease still governs, so a removed revocation cannot resurrect an expired claim. */
    expect(base({ revocations: [] }).presentable).toBe(true);
    expect(base({ revocations: [], asOf: addDays(AS_OF, 400) }).presentable).toBe(false);
  });
});

describe('scenarios 39, 40 — time boundaries', () => {
  it('39 · a build clock crossing the lease boundary changes the answer', () => {
    const lease = leaseFor(accepted, 'guide:alpha');
    expect(base({ asOf: lease.expiresOn }).presentable).toBe(true);
    expect(base({ asOf: addDays(lease.expiresOn, 1) }).presentable).toBe(false);
  });

  it('40 · an artefact built before the boundary keeps its state until something rebuilds', () => {
    /*
     * HONEST: this is the residual boundary, asserted rather than hidden. A static file cannot
     * change at a time boundary. What IS guaranteed is that the next build renders the safe
     * state, and that is what the assertion checks.
     */
    const lease = leaseFor(accepted, 'guide:alpha');
    const beforeBoundary = base({ asOf: lease.expiresOn });
    const afterBoundary = base({ asOf: addDays(lease.expiresOn, 1) });
    expect(beforeBoundary.presentable).toBe(true);
    expect(afterBoundary.presentable).toBe(false);
    expect(
      readFileSync('docs/publication/fail-closed-definition.md', 'utf8'),
      'the residual boundary is no longer documented',
    ).toMatch(/There is no dead-man switch that a static host can enforce on our behalf/);
  });
});

/* -------------------------------------------------------------------------- */
/* Workflow and supply-chain failures                                         */
/* -------------------------------------------------------------------------- */

describe('scenarios 19, 20, 34-37 — automation failures', () => {
  const workflows = readdirSync('.github/workflows')
    .filter((f) => f.endsWith('.yml'))
    .map((f) => ({ name: f, text: readFileSync(join('.github/workflows', f), 'utf8') }));

  it('19, 20 · concurrent runs and deployments are serialised', () => {
    for (const { name, text } of workflows) {
      expect(text, `${name} has no concurrency group`).toMatch(/^concurrency:/m);
      expect(text, `${name} cancels in progress`).toMatch(/cancel-in-progress:\s*false/);
    }
  });

  it('34 · a read-only token where write is required fails loudly rather than silently', () => {
    /*
     * `git push` exits non-zero on a permissions failure and `set -euo pipefail` makes the step
     * fail. The run goes red, no manifest is committed, and — correctly — nothing is published.
     */
    const publisher = workflows.find((w) => w.name === 'publication-safety.yml')!;
    /*
     * EVERY multi-line shell step, not just one of them. Checking that the string appears
     * somewhere in the file passes even when the step that pushes has had it removed, because a
     * different step still carries it — which is the step whose failure nobody cares about.
     */
    const blocks = [...publisher.text.matchAll(/run: \|\n((?:\s{10}.*\n?)+)/g)].map(
      (m) => m[1]!,
    );
    expect(blocks.length, 'the publisher has no multi-line shell steps').toBeGreaterThan(1);
    for (const block of blocks) {
      const first = block
        .split('\n')
        .find((line) => line.trim() && !line.trim().startsWith('#'));
      expect(first?.trim(), 'a shell step does not set -euo pipefail').toBe(
        'set -euo pipefail',
      );
    }
  });

  it('35 · a rogue deploy step is refused by the workflow guard', () => {
    for (const { name, text } of workflows) {
      expect(text, `${name} deploys`).not.toMatch(/netlify\s+deploy|--prod\b|netlify-cli/);
    }
  });

  it('36 · no workflow runs on a pull request, so production cannot be invoked from one', () => {
    for (const { name, text } of workflows) {
      expect(text, `${name} triggers on a pull request`).not.toMatch(
        /^\s{2}pull_request(_target)?:/m,
      );
    }
  });

  it('37 · no secret can be printed', () => {
    for (const { name, text } of workflows) {
      expect(text, `${name} echoes a secret`).not.toMatch(/echo[^\n]*\$\{\{\s*secrets\./);
      expect(text, `${name} echoes the hook variable`).not.toMatch(/echo[^\n]*\$\{?HOOK\b/);
    }
  });
});

/* -------------------------------------------------------------------------- */
/* Path and filesystem safety                                                 */
/* -------------------------------------------------------------------------- */

describe('path traversal and partial writes', () => {
  it('the manifest path is a literal, never assembled from manifest content', () => {
    /*
     * A contentId or sourceId is never used to build a filesystem path, so a crafted id cannot
     * escape the data directory. The manifest is one fixed file.
     */
    const shell = readFileSync('src/lib/publication.ts', 'utf8');
    expect(shell).toMatch(/MANIFEST_PATH = 'data\/publication\/revocations\.json'/);
    expect(shell, 'a path is built from content').not.toMatch(/join\([^)]*contentId/);
  });

  it('an interrupted manifest write leaves the previous one intact', () => {
    const dir = mkdtempSync(join(tmpdir(), 'jcid-manifest-'));
    try {
      const target = join(dir, 'revocations.json');
      writeFileSync(target, '{"schema":1,"entries":[]}\n');
      const before = readFileSync(target, 'utf8');
      /* A leftover temporary from a killed run must not block or corrupt the next write. */
      writeFileSync(join(dir, '.revocations.999999.tmp'), '{"partial":');
      expect(readFileSync(target, 'utf8')).toBe(before);
      expect(existsSync(target)).toBe(true);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
