import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * The scheduled workflow, checked structurally.
 *
 * ---------------------------------------------------------------------------
 * WHY A TEST AND NOT A REVIEW
 * ---------------------------------------------------------------------------
 * This repository had no CI at all before Wave 48, so this file is the first thing in it that
 * runs unattended with access to a token. Every property below is one that a reviewer would
 * check once and never check again, and every one of them is a single careless line away:
 * `permissions: write-all` because something needed it; an unpinned `@v4` because a SHA is
 * ugly; a deploy step because the workflow was already installing dependencies.
 *
 * ---------------------------------------------------------------------------
 * PARSED, NOT GREPPED, WHERE IT MATTERS
 * ---------------------------------------------------------------------------
 * The permissions block is extracted structurally rather than matched as a substring, because
 * a substring guard for `contents: read` passes on a file that ALSO grants `contents: write`
 * further down. The two forms are asserted separately below for exactly that reason.
 */

const DIR = '.github/workflows';

/**
 * Comments removed.
 *
 * Necessary, and learned the hard way: the workflow's own header explains that it does not
 * deploy and that it never passes `--accept`, and the first version of the guards below matched
 * those sentences and reported the file as violating the rules it documents. A guard that fires
 * on a correct file's explanation of its own correctness is a guard that gets deleted.
 *
 * Only full-line comments and trailing comments are stripped; nothing here parses YAML deeply,
 * so a `#` inside a quoted string would be over-stripped. There is none, and the `uses:`
 * version comments are asserted against the RAW text for that reason.
 */
function withoutComments(text: string): string {
  return text
    .split('\n')
    .map((line) => (/^\s*#/.test(line) ? '' : line.replace(/\s+#.*$/, '')))
    .join('\n');
}

const workflows = existsSync(DIR)
  ? readdirSync(DIR)
      .filter((f) => f.endsWith('.yml') || f.endsWith('.yaml'))
      .map((f) => {
        const raw = readFileSync(join(DIR, f), 'utf8');
        return { name: f, raw, text: withoutComments(raw) };
      })
  : [];

/** The keys directly under `jobs:`. */
function jobNames(text: string): string[] {
  const lines = text.split('\n');
  const start = lines.findIndex((l) => /^jobs:\s*$/.test(l));
  if (start === -1) return [];
  const names: string[] = [];
  for (const line of lines.slice(start + 1)) {
    if (/^\S/.test(line)) break;
    const match = /^ {2}([a-z][a-z0-9_-]*):\s*$/.exec(line);
    if (match) names.push(match[1]!);
  }
  return names;
}

/** The top-level `permissions:` block, as key/value pairs. */
function topLevelPermissions(text: string): Record<string, string> {
  const lines = text.split('\n');
  const start = lines.findIndex((l) => /^permissions:\s*$/.test(l));
  if (start === -1) return {};
  const out: Record<string, string> = {};
  for (const line of lines.slice(start + 1)) {
    const match = /^\s{2}([a-z-]+):\s*(\S+)\s*$/.exec(line);
    if (!match) break;
    out[match[1]!] = match[2]!;
  }
  return out;
}

/**
 * WAVE 54 AMENDMENT — from one global rule to per-workflow authority.
 *
 * Wave 48 asserted a single workflow holding `contents: read`, and that was right when the only
 * automation was an observer. Wave 54 adds a second holding `contents: write`, because Netlify
 * builds from the repository and a commit is the ONLY channel from a detected revocation to a
 * reader.
 *
 * Collapsing that into "workflows may write" would have thrown the guarantee away. So the rules
 * below are stated PER WORKFLOW, and the difference in authority is itself asserted: the
 * observer may not write, and the publisher may write exactly one path and may not deploy.
 */
const AUTHORITY = {
  'source-monitor.yml': {
    permissions: { contents: 'read' },
    maySecret: false,
    mayBuild: false,
    mayCommit: false,
  },
  'publication-safety.yml': {
    permissions: { contents: 'write' },
    maySecret: true,
    mayBuild: true,
    mayCommit: true,
  },
} as const;

describe('the repository has exactly the automation it claims', () => {
  it('contains exactly the two workflows whose authority is declared', () => {
    expect(workflows.map((w) => w.name).sort()).toEqual(Object.keys(AUTHORITY).sort());
  });
});

describe('least privilege', () => {
  it('declares a top-level permissions block', () => {
    for (const { name, text } of workflows) {
      expect(/^permissions:\s*$/m.test(text), `${name} declares no permissions block`).toBe(
        true,
      );
    }
  });

  it('grants exactly the permissions its declared authority allows', () => {
    for (const { name, text } of workflows) {
      const declared = AUTHORITY[name as keyof typeof AUTHORITY];
      expect(topLevelPermissions(text), `${name} exceeds its declared authority`).toEqual(
        declared.permissions,
      );
    }
  });

  it('the observer is read-only, and that is not negotiable', () => {
    /*
     * Stated separately and by name. The publisher's write access is justified by what its
     * artefact can express; the observer has no such justification and never will.
     */
    const monitor = workflows.find((w) => w.name === 'source-monitor.yml')!;
    expect(topLevelPermissions(monitor.text)).toEqual({ contents: 'read' });
    expect(monitor.text, 'the observer commits').not.toMatch(/git (commit|push|add)/);
  });

  it('grants no write permission anywhere in the file', () => {
    /*
     * Separate from the block check on purpose: a JOB may re-declare permissions, and a
     * job-level `permissions: contents: write` would sail past a guard that only read the top
     * of the file.
     */
    for (const { name, text } of workflows) {
      const declared = AUTHORITY[name as keyof typeof AUTHORITY];
      /* Nothing but `contents` may ever be granted write, in any workflow. */
      expect(text, `${name} grants write beyond contents`).not.toMatch(
        /^\s*(packages|pull-requests|issues|id-token|actions|deployments|pages|security-events|statuses|checks):\s*write\s*$/m,
      );
      expect(text, `${name} grants write-all`).not.toMatch(/permissions:\s*write-all/);
      if (declared.permissions.contents !== 'write') {
        expect(text, `${name} grants contents: write without authority`).not.toMatch(
          /^\s*contents:\s*write\s*$/m,
        );
      }
    }
  });

  it('references a secret only where declared, and only the one named secret', () => {
    for (const { name, text } of workflows) {
      const declared = AUTHORITY[name as keyof typeof AUTHORITY];
      const referenced = [...text.matchAll(/\$\{\{\s*secrets\.([A-Z0-9_]+)\s*\}\}/g)].map(
        (m) => m[1]!,
      );
      if (!declared.maySecret) {
        expect(referenced, `${name} references a secret without authority`).toEqual([]);
      } else {
        expect(referenced, `${name} references an unexpected secret`).toEqual([
          'NETLIFY_BUILD_HOOK_URL',
        ]);
      }
    }
  });
});

describe('supply chain', () => {
  it('pins every third-party action to a 40-character commit SHA', () => {
    /*
     * A tag is mutable. `@v4` is whatever the action's owner last pointed it at, and this job
     * checks out the repository — so an owner compromise would be a repository compromise.
     */
    for (const { name, text } of workflows) {
      const uses = [...text.matchAll(/^\s*uses:\s*(\S+)/gm)].map((m) => m[1]!);
      expect(uses.length, `${name} uses no actions at all`).toBeGreaterThan(0);
      for (const ref of uses) {
        expect(ref, `${name} uses an unpinned action: ${ref}`).toMatch(/@[0-9a-f]{40}$/);
      }
    }
  });

  it('records which version each SHA corresponds to', () => {
    /* A bare SHA is unreviewable. The trailing comment is what makes an upgrade legible. */
    for (const { name, raw } of workflows) {
      for (const line of raw.split('\n')) {
        if (!/^\s*uses:/.test(line)) continue;
        expect(line, `${name} pins a SHA with no version comment: ${line.trim()}`).toMatch(
          /#\s*v?\d+\.\d+/,
        );
      }
    }
  });

  it('uses only first-party actions from the actions organisation', () => {
    for (const { name, text } of workflows) {
      for (const match of text.matchAll(/^\s*uses:\s*([^@\s]+)@/gm)) {
        expect(match[1]!, `${name} uses a third-party action: ${match[1]}`).toMatch(
          /^actions\//,
        );
      }
    }
  });
});

describe('the workflow cannot publish anything', () => {
  it('runs no deployment, no publish and no release step', () => {
    /*
     * WAVE 54 AMENDMENT. The forbidden thing is DEPLOYING — shipping an artefact built here to
     * production. The publication workflow may POST a build hook, which is not a deploy: it
     * asks the host to rebuild whatever is already on the production branch, carrying no
     * artefact and no code of its own. That distinction is the whole point of the design, so
     * the patterns name the acts rather than the vendor.
     */
    const FORBIDDEN = [
      /netlify\s+deploy/i,
      /netlify-cli/i,
      /--prod\b/,
      /vercel\s+deploy/i,
      /\bnpm\s+publish\b/,
      /gh-pages/i,
      /peaceiris\/actions-gh-pages/i,
      /aws\s+s3\s+(cp|sync)/i,
      /wrangler\s+(publish|deploy)/i,
      /\bdns\b/i,
    ];
    for (const { name, text } of workflows) {
      for (const pattern of FORBIDDEN) {
        expect(pattern.test(text), `${name} matches ${pattern}`).toBe(false);
      }
    }
  });

  it('builds only where declared, and only to verify before committing', () => {
    /*
     * The observer must never build: it has nothing to verify and a build would be the first
     * step towards it publishing. The publisher builds precisely so that a manifest which would
     * degrade the whole site is caught as a code failure BEFORE it is committed.
     */
    for (const { name, text } of workflows) {
      const declared = AUTHORITY[name as keyof typeof AUTHORITY];
      const builds = /npm run build|next build/.test(text);
      expect(builds, `${name} build authority mismatch`).toBe(declared.mayBuild);
      if (declared.mayBuild) {
        const build = text.indexOf('npm run build');
        const audit = text.indexOf('audit:publication');
        const commit = text.indexOf('git commit');
        expect(audit, `${name} builds without auditing the result`).toBeGreaterThan(build);
        expect(commit, `${name} commits before verifying the build`).toBeGreaterThan(audit);
      }
    }
  });

  it('never advances the baseline — accepting is a person’s action', () => {
    /*
     * Unchanged and absolute. NO workflow may pass --accept, because accepting is the one act
     * that grants trust. The publisher writes a manifest that can only take trust away.
     */
    for (const { name, text } of workflows) {
      expect(text, `${name} passes --accept`).not.toMatch(/--accept/);
      expect(text, `${name} writes the accepted baseline`).not.toMatch(
        /data\/monitoring\/baseline\.json/,
      );
    }
  });

  it('commits only where declared, and only the revocation manifest', () => {
    for (const { name, text } of workflows) {
      const declared = AUTHORITY[name as keyof typeof AUTHORITY];
      const commits = /git (commit|push|add)/.test(text);
      expect(commits, `${name} commit authority mismatch`).toBe(declared.mayCommit);
      if (!declared.mayCommit) continue;

      /*
       * `git add` is given a literal path, never a directory and never `.`, so a dirty working
       * tree cannot carry an unrelated change into production. The staged-file check in the
       * workflow is the second line of defence and is asserted here so it cannot be dropped.
       */
      const adds = [...text.matchAll(/git add\s+(\S+)/g)].map((m) => m[1]!);
      expect(adds, `${name} stages something other than the manifest`).toEqual([
        'data/publication/revocations.json',
      ]);
      expect(text, `${name} stages everything`).not.toMatch(/git add\s+(\.|-A|--all)/);
      expect(text, `${name} dropped the staged-file check`).toMatch(
        /git diff --cached --name-only/,
      );
    }
  });
});

describe('the workflow is bounded', () => {
  it('declares a timeout on every job', () => {
    for (const { name, text } of workflows) {
      /*
       * Jobs are the keys under `jobs:`, not every two-space key in the file. The first form
       * counted `schedule:` and `inputs:` as jobs and demanded a timeout for each of them.
       */
      const jobs = jobNames(text);
      const timeouts = [...text.matchAll(/^\s*timeout-minutes:\s*(\d+)/gm)];
      expect(jobs.length, `${name} declares no jobs`).toBeGreaterThan(0);
      expect(
        timeouts.length,
        `${name} has ${jobs.length} job(s) — ${jobs.join(', ')} — and ${timeouts.length} timeout(s)`,
      ).toBe(jobs.length);
      for (const timeout of timeouts) {
        expect(Number(timeout[1]), `${name} allows ${timeout[1]} minutes`).toBeLessThanOrEqual(
          30,
        );
      }
    }
  });

  it('serialises runs, so no publisher sees a doubled request rate', () => {
    for (const { name, text } of workflows) {
      expect(text, `${name} declares no concurrency group`).toMatch(/^concurrency:\s*$/m);
      expect(text, `${name} cancels a run in progress`).toMatch(/cancel-in-progress:\s*false/);
    }
  });

  it('bounds artifact retention', () => {
    for (const { name, text } of workflows) {
      if (!/upload-artifact/.test(text)) continue;
      const retention = /retention-days:\s*(\d+)/.exec(text);
      expect(retention, `${name} uploads an artifact with unbounded retention`).not.toBeNull();
      expect(Number(retention![1]), `${name} keeps artifacts too long`).toBeLessThanOrEqual(90);
    }
  });

  it('runs no matrix, so the job count cannot fan out', () => {
    for (const { name, text } of workflows) {
      expect(text, `${name} declares a matrix`).not.toMatch(/^\s*strategy:\s*$/m);
    }
  });
});

describe('the trigger surface', () => {
  it('runs on a schedule and on manual dispatch, and on nothing else', () => {
    for (const { name, text } of workflows) {
      const triggers = [...text.matchAll(/^ {2}([a-z_]+):\s*$/gm)]
        .map((m) => m[1]!)
        .filter((t) =>
          [
            'schedule',
            'workflow_dispatch',
            'push',
            'pull_request',
            'pull_request_target',
            'issue_comment',
            'workflow_run',
          ].includes(t),
        );
      expect([...new Set(triggers)].sort(), `${name} triggers`).toEqual([
        'schedule',
        'workflow_dispatch',
      ]);
    }
  });

  it('never runs on pull_request_target, which would expose privileged context', () => {
    for (const { name, text } of workflows) {
      expect(text, `${name} uses pull_request_target`).not.toMatch(/pull_request_target/);
    }
  });

  it('runs weekly rather than daily, because the shortest freshness window is sixty days', () => {
    const monitor = workflows.find((w) => w.name === 'source-monitor.yml')!;
    const cron = /cron:\s*'([^']+)'/.exec(monitor.text);
    expect(cron, 'no schedule').not.toBeNull();
    const [, , , , weekday] = cron![1]!.split(' ');
    expect(weekday, 'the schedule is not weekly').not.toBe('*');
  });

  it('offers a bounded manual run and a dry run', () => {
    const monitor = workflows.find((w) => w.name === 'source-monitor.yml')!;
    expect(monitor.text).toMatch(/workflow_dispatch:/);
    expect(monitor.text).toMatch(/inputs:/);
    expect(monitor.text, 'no way to select specific sources').toMatch(/sources:/);
    expect(monitor.text, 'no dry run').toMatch(/dry_run:/);
  });
});

describe('the workflow verifies itself before trusting the internet', () => {
  it('runs the offline audits before the live observation', () => {
    /*
     * If the state machine is broken, a live run produces findings that are artefacts of our
     * own code — and reporting those as facts about publishers is worse than reporting nothing.
     */
    const monitor = workflows.find((w) => w.name === 'source-monitor.yml')!;
    const offline = monitor.text.indexOf('audit:monitoring');
    const live = monitor.text.indexOf('--json > monitoring-report.json');
    expect(offline, 'the offline audit is not run').toBeGreaterThan(-1);
    expect(live, 'the live observation is not run').toBeGreaterThan(-1);
    expect(offline, 'the live run happens before the offline audit').toBeLessThan(live);
  });

  it('proves the manifest against a real build before it commits it', () => {
    /*
     * Order is the whole guarantee here. A manifest that would degrade every page is a code
     * failure, not a publishing decision — and once committed it deploys on its own, because
     * Netlify builds from the repository. So the build and `audit:publication` must both come
     * BEFORE `git add`, not after it and not instead of each other.
     *
     * A mutation that deleted the build-and-audit step still passed the earlier guards: they
     * checked that the strings existed somewhere in the file, which is not the same claim.
     */
    const publisher = workflows.find((w) => w.name === 'publication-safety.yml')!;
    const build = publisher.text.indexOf('npm run build');
    const audit = publisher.text.indexOf('npm run audit:publication');
    const commit = publisher.text.indexOf('git add');
    expect(build, 'the manifest is committed without a build behind it').toBeGreaterThan(-1);
    expect(audit, 'the build result is never audited').toBeGreaterThan(-1);
    expect(commit, 'nothing is committed at all').toBeGreaterThan(-1);
    expect(audit, 'the build is not audited').toBeGreaterThan(build);
    expect(commit, 'the manifest is committed before it is proved').toBeGreaterThan(audit);
  });

  it('the sweep skips cleanly while its secret is absent, rather than failing or firing blind', () => {
    /*
     * The activation state this repository is actually in. NETLIFY_BUILD_HOOK_URL does not
     * exist, and the correct behaviour with it missing is not "fail" and not "POST to an empty
     * URL" — it is to skip, say so, and exit 0. A workflow that goes red every week because a
     * secret an owner has not created yet is still not created teaches everyone to ignore it,
     * and then the sweep is not a dead-man switch, it is a decoration.
     *
     * A mutation that replaced the emptiness check with `if false` passed every other guard in
     * this file: the step would have run `curl` against an empty URL on every scheduled run.
     */
    const publisher = workflows.find((w) => w.name === 'publication-safety.yml')!;
    const sweep = publisher.text.slice(publisher.text.indexOf('  sweep:'));
    expect(sweep.length, 'the sweep job is gone').toBeGreaterThan(0);

    /* It tests the secret itself, not a constant. */
    expect(sweep, 'the sweep no longer checks whether the hook is set').toMatch(
      /if \[ -z "\$\{HOOK\}" \]; then/,
    );
    /* And the branch that takes ends the step successfully. */
    const guarded = sweep.slice(sweep.indexOf('if [ -z "${HOOK}"'));
    const branch = guarded.slice(0, guarded.indexOf('fi'));
    expect(branch, 'the unset branch does not exit successfully').toMatch(/exit 0/);
    expect(branch, 'the unset branch does not say why it skipped').toMatch(/not activated/i);
    /* The curl must come after the guard, never before it. */
    expect(
      sweep.indexOf('curl'),
      'the hook is called before the guard that checks it exists',
    ).toBeGreaterThan(sweep.indexOf('if [ -z "${HOOK}"'));
  });

  it('no step that handles the build hook switches on shell tracing', () => {
    /*
     * `set -x` prints every command before running it, arguments included. In the step that
     * POSTs to the build hook, that means printing the hook URL into a public Actions log —
     * which is the whole secret, in plaintext, retrievable by anyone who can read the run.
     *
     * The step is careful in every other way: the URL is never echoed, only the status code is
     * reported, and the variable is quoted. None of that survives tracing, because tracing
     * happens below the level the step controls.
     *
     * Checked on EVERY shell block rather than only the hook one. A trace switched on three
     * steps earlier is still in effect when the hook step runs if they share a shell, and the
     * cost of the wider rule is nil: nothing in either workflow needs tracing.
     */
    for (const { name, text } of workflows) {
      const blocks = [...text.matchAll(/run: \|\n((?:\s{10}.*\n?)+)/g)].map((m) => m[1]!);
      for (const block of blocks) {
        expect(
          /^\s*set\s+-[a-z]*x/m.test(block),
          `${name} switches on shell tracing in a step that may handle the build hook`,
        ).toBe(false);
      }
      /* And nowhere else in the file either. */
      expect(text, `${name} uses set -x`).not.toMatch(/\bset\s+-[a-z]*x\b/);
    }
  });

  it('no step prints the environment', () => {
    /*
     * The same exposure as `set -x`, by a shorter route. `env`, `printenv` and `export -p` each
     * write every variable in scope to the log, and in the publisher that scope contains the
     * build hook. A debugging step added during an incident is exactly when this gets written
     * and exactly when nobody re-reads the diff.
     *
     * `env VAR=value command` is a different thing - it SETS a variable rather than listing
     * them - so the pattern requires the word to stand alone as a command.
     */
    const DUMPS = /(?:^|[;&|]|\n)\s*(?:env|printenv|set)\s*(?:$|[;&|\n])|export\s+-p\b/;
    for (const { name, text } of workflows) {
      const blocks = [
        ...[...text.matchAll(/run: \|\n((?:\s{8,}.*\n?)+)/g)].map((m) => m[1]!),
        ...[...text.matchAll(/run: (?!\|)(.+)/g)].map((m) => m[1]!),
      ];
      expect(blocks.length, `${name} has no run steps, so this proves nothing`).toBeGreaterThan(
        0,
      );
      for (const block of blocks) {
        expect(
          DUMPS.test(block),
          `${name} prints the environment in a step whose scope may hold the build hook`,
        ).toBe(false);
      }
    }
  });

  it('installs with npm ci, so the run is reproducible', () => {
    for (const { name, text } of workflows) {
      expect(text, `${name} does not use npm ci`).toMatch(/npm ci/);
      expect(text, `${name} uses npm install`).not.toMatch(/npm install/);
    }
  });
});
